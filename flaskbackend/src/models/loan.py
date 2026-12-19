# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\loan.py
from src.models.base import BaseModel
from src.extensions import db
from src.enums import LoanStatus, PaymentStatus
from sqlalchemy import Enum
from datetime import datetime


# Only APPROVED and ACTIVE loans can accept payments.
PAYABLE_STATES = {LoanStatus.APPROVED, LoanStatus.ACTIVE}


class Loan(BaseModel):
    __tablename__ = 'loans'

    borrower_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    interest_rate = db.Column(db.Float, nullable=False)
    term_months = db.Column(db.Integer, nullable=False)
    status = db.Column(
        Enum(LoanStatus, values_callable=lambda x: [e.value for e in x]),
        default=LoanStatus.PENDING,
        nullable=False,
    )
    purpose = db.Column(db.String(255), nullable=True)

    borrower = db.relationship('User', back_populates='loans')
    payments = db.relationship('Payment', back_populates='loan', lazy='dynamic')
    transactions = db.relationship('Transaction', back_populates='loan', lazy='dynamic')

    def validate(self):
        if not self.amount or self.amount <= 0:
            raise ValueError("Loan amount must be positive")
        if self.interest_rate is None or self.interest_rate < 0:
            raise ValueError("Interest rate cannot be negative")
        if not self.term_months or self.term_months <= 0:
            raise ValueError("Term months must be positive")
        if self.purpose and len(self.purpose) > 255:
            raise ValueError("Purpose cannot exceed 255 characters")

    # ---------- Computed helpers ----------

    def get_total_paid(self):
        payments = self.payments.all()
        return sum(
            float(p.amount) for p in payments
            if p.status == PaymentStatus.COMPLETED
        )

    def get_remaining_balance(self):
        return max(float(self.amount) - self.get_total_paid(), 0.0)

    def get_total_interest(self):
        # Simple-interest approximation matching most LMS: interest = amount * rate% * term/12
        # If your business uses amortization formula, compute the sum of scheduled interest instead
        # (optional — leave 0 if not needed)
        return float(self.amount) * (float(self.interest_rate) / 100.0) * (self.term_months / 12.0)

    def to_dict(self, include_payments=False):
        total_paid = self.get_total_paid()
        remaining = max(float(self.amount) - total_paid, 0.0)
        total_interest = self.get_total_interest()
        progress_percent = (
            100.0 * total_paid / float(self.amount)
            if float(self.amount) > 0 else 0.0
        )

        data = super().to_dict()
        data.update({
            "borrower_id": self.borrower_id,
            "amount": float(self.amount),
            "interest_rate": float(self.interest_rate),
            "term_months": self.term_months,
            "purpose": self.purpose,
            "status": self.status.value if self.status else None,
            # ⬇️ NEW: real-time figures derived from payments
            "total_paid": round(total_paid, 2),
            "remaining_balance": round(remaining, 2),
            "total_interest": round(total_interest, 2),
            "progress_percent": round(progress_percent, 2),
        })

        if include_payments:
            payments = self.payments.all()
            data["payments"] = [p.to_dict() for p in payments]

        return data

    def update_balance(self):
        payments = self.payments.all()
        total_paid = sum(
            float(p.amount) for p in payments
            if p.status == PaymentStatus.COMPLETED
        )
        remaining = float(self.amount) - total_paid

        if remaining <= 0 and self.status in PAYABLE_STATES:
            self.status = LoanStatus.PAID
            self.save()

        return max(remaining, 0.0)

    def __repr__(self):
        return f"<Loan {self.id} | {self.status.value if self.status else 'Unknown'}>"