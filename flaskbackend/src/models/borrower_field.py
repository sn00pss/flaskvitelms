# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\borrower_field.py
from src.models.base import BaseModel
from src.extensions import db


class BorrowerFieldDefinition(BaseModel):
    """
    Global template of custom fields that apply to every borrower.
    Admin defines these once; each borrower has a value for each definition.
    """
    __tablename__ = "borrower_field_definitions"

    label = db.Column(db.String(120), nullable=False)
    key = db.Column(db.String(60), nullable=False, unique=True, index=True)  # snake_case identifier
    field_type = db.Column(db.String(20), nullable=False, default="text")
    # ^ text | textarea | number | date | select | boolean
    required = db.Column(db.Boolean, nullable=False, default=False)
    options = db.Column(db.Text, nullable=True)  # JSON array string for select field_type
    order = db.Column(db.Integer, nullable=False, default=0)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    placeholder = db.Column(db.String(200), nullable=True)

    values = db.relationship(
        "BorrowerFieldValue",
        back_populates="definition",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    def validate(self):
        if not self.label or not self.label.strip():
            raise ValueError("Label is required")
        if not self.key or not self.key.strip():
            raise ValueError("Key is required")
        if not self.key.replace("_", "").isalnum():
            raise ValueError("Key must contain only letters, digits, and underscores")
        if self.key != self.key.lower():
            raise ValueError("Key must be lowercase")
        if self.field_type not in {"text", "textarea", "number", "date", "select", "boolean"}:
            raise ValueError("Invalid field_type")
        if self.field_type == "select" and not self.options:
            raise ValueError("Select fields require options")

    def to_dict(self):
        import json
        data = super().to_dict()
        opts = None
        if self.options:
            try:
                opts = json.loads(self.options)
            except Exception:
                opts = None
        data.update({
            "label": self.label,
            "key": self.key,
            "field_type": self.field_type,
            "required": self.required,
            "options": opts,
            "order": self.order,
            "is_active": self.is_active,
            "placeholder": self.placeholder,
        })
        return data

    def __repr__(self):
        return f"<BorrowerFieldDefinition {self.key} ({self.field_type})>"


class BorrowerFieldValue(BaseModel):
    """
    The value of a custom field for a specific borrower.
    EAV pattern — one row per (borrower, definition) pair.
    """
    __tablename__ = "borrower_field_values"

    borrower_id = db.Column(db.Integer, db.ForeignKey("borrowers.id"), nullable=False, index=True)
    field_definition_id = db.Column(
        db.Integer,
        db.ForeignKey("borrower_field_definitions.id"),
        nullable=False,
        index=True,
    )
    value = db.Column(db.Text, nullable=True)  # stored as text; parsed on output

    borrower = db.relationship("Borrower", back_populates="field_values")
    definition = db.relationship("BorrowerFieldDefinition", back_populates="values")

    __table_args__ = (
        db.UniqueConstraint("borrower_id", "field_definition_id", name="uq_borrower_field"),
    )

    def to_dict(self, include_definition=False):
        data = super().to_dict()
        data.update({
            "borrower_id": self.borrower_id,
            "field_definition_id": self.field_definition_id,
            "value": self.value,
        })
        if include_definition and self.definition:
            data["definition"] = {
                "key": self.definition.key,
                "label": self.definition.label,
                "field_type": self.definition.field_type,
            }
        return data

    def __repr__(self):
        return f"<BorrowerFieldValue borrower={self.borrower_id} field={self.field_definition_id}>"