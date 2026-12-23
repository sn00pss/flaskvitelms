# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\borrower.py
from src.models.base import BaseModel
from src.extensions import db
from datetime import datetime


class Borrower(BaseModel):
    __tablename__ = "borrowers"

    borrower_number = db.Column(db.String(30), unique=True, nullable=False, index=True)

    # Required — at least first/last OR business name
    first_name = db.Column(db.String(80), nullable=True)
    last_name = db.Column(db.String(80), nullable=True)
    business_name = db.Column(db.String(180), nullable=True)

    # Optional
    date_of_birth = db.Column(db.Date, nullable=True)
    email = db.Column(db.String(120), nullable=True, index=True)
    mobile = db.Column(db.String(30), nullable=True, index=True)
    gender = db.Column(db.String(20), nullable=True)
    title = db.Column(db.String(60), nullable=True)
    description = db.Column(db.Text, nullable=True)
    address = db.Column(db.Text, nullable=True)

    photo_url = db.Column(db.String(255), nullable=True)  # legacy — superseded by BorrowerFile

    is_restricted = db.Column(db.Boolean, nullable=False, default=False)
    restriction_reason = db.Column(db.String(255), nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)

    created_by = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)

    # Linked login User account — one User can only be linked to one Borrower
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=True,
        unique=True,
    )

    # Relationships
    loans = db.relationship(
        "Loan", back_populates="borrower", lazy="dynamic",
        foreign_keys="Loan.borrower_id",
    )
    notes = db.relationship(
        "BorrowerNote", back_populates="borrower",
        lazy="dynamic", cascade="all, delete-orphan",
    )
    field_values = db.relationship(
        "BorrowerFieldValue", back_populates="borrower",
        lazy="dynamic", cascade="all, delete-orphan",
    )
    files = db.relationship(
        "BorrowerFile", back_populates="borrower",
        lazy="dynamic", cascade="all, delete-orphan",
    )
    creator = db.relationship("User", foreign_keys=[created_by])
    user = db.relationship(
        "User",
        foreign_keys=[user_id],
        backref=db.backref("borrower", uselist=False),
    )

    # ---------- Validation ----------

    def validate(self):
        has_name = bool((self.first_name or "").strip() or (self.last_name or "").strip())
        has_business = bool((self.business_name or "").strip())
        if not (has_name or has_business):
            raise ValueError(
                "Borrower requires at least a first/last name or a business name."
            )
        if self.mobile and len(self.mobile) > 30:
            raise ValueError("Mobile number cannot exceed 30 characters")
        if self.email and len(self.email) > 120:
            raise ValueError("Email cannot exceed 120 characters")

    # ---------- Display helpers ----------

    @property
    def individual_name(self) -> str:
        return " ".join(p for p in [self.first_name, self.last_name] if p).strip()

    @property
    def display_name(self) -> str:
        if self.business_name and self.individual_name:
            return f"{self.business_name} ({self.individual_name})"
        return self.business_name or self.individual_name or f"Borrower #{self.id}"

    def last_loan_status(self):
        """Return the status value of the most recent loan, or None."""
        from src.models.loan import Loan
        loan = (
            Loan.query
            .filter_by(borrower_id=self.id)
            .order_by(Loan.created_at.desc())
            .first()
        )
        return loan.status.value if loan and loan.status else None

    # ---------- Serialization ----------

    def to_dict(self, include_loans=False, include_custom_fields=True):
        data = super().to_dict()

        # Compute photo_url from the BorrowerFile table (photo purpose)
        has_photo = self.files.filter_by(purpose="photo").first() is not None
        photo_url = f"/api/borrowers/{self.id}/photo" if has_photo else None

        data.update({
            "borrower_number": self.borrower_number,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "business_name": self.business_name,
            "individual_name": self.individual_name,
            "display_name": self.display_name,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else None,
            "email": self.email,
            "mobile": self.mobile,
            "gender": self.gender,
            "title": self.title,
            "description": self.description,
            "address": self.address,
            "photo_url": photo_url,
            "is_restricted": self.is_restricted,
            "restriction_reason": self.restriction_reason,
            "is_active": self.is_active,
            "created_by": self.created_by,
            # Linked login User
            "user_id": self.user_id,
            "linked_user": (
                {
                    "id": self.user.id,
                    "email": self.user.email,
                    "name": self.user.name,
                    "role": self.user.role,
                }
                if self.user else None
            ),
        })

        if include_custom_fields:
            try:
                from src.services.borrower_field_service import get_borrower_field_values_map
                data["custom_fields"] = get_borrower_field_values_map(self.id)
            except Exception:
                data["custom_fields"] = {}

        if include_loans:
            data["loans"] = [l.to_dict() for l in self.loans.all()]
        return data

    def __repr__(self):
        return f"<Borrower {self.id} | {self.borrower_number} | {self.display_name}>"