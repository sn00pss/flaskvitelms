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

    def get_total_interest(self):
        """
        Amortized total interest, using the same annuity formula as
        loan_service.generate_amortization_schedule so figures reconcile
        to the centavo.
        """
        if not self.amount or not self.term_months:
            return 0.0
        if not self.interest_rate:
            return 0.0

        principal = float(self.amount)
        monthly_rate = float(self.interest_rate) / 100.0 / 12.0
        months = int(self.term_months)

        if monthly_rate > 0:
            factor = (1 + monthly_rate) ** months
            monthly_payment = (
                principal / months
                if factor == 1.0
                else principal * (monthly_rate * factor) / (factor - 1)
            )
        else:
            monthly_payment = principal / months

        # Match schedule precision: sum per-month interest from the
        # same logic the schedule uses (avoids rounding drift).
        remaining_balance = principal
        total_interest = 0.0
        for i in range(1, months + 1):
            interest_portion = round(remaining_balance * monthly_rate, 2)
            total_interest += interest_portion

            if i == months:
                principal_portion = round(remaining_balance, 2)
            else:
                principal_portion = round(monthly_payment - interest_portion, 2)

            remaining_balance = round(remaining_balance - principal_portion, 2)
            if abs(remaining_balance) < 0.01:
                remaining_balance = 0.0

        return round(total_interest, 2)

    def get_total_owed(self):
        """Total amount the borrower must pay = principal + total interest."""
        return float(self.amount) + self.get_total_interest()

    def get_remaining_balance(self):
        """Remaining balance = total owed − total paid (principal + interest model)."""
        return max(self.get_total_owed() - self.get_total_paid(), 0.0)

    def to_dict(self, include_payments=False):
        total_paid = self.get_total_paid()
        total_interest = self.get_total_interest()
        total_owed = float(self.amount) + total_interest
        remaining = max(total_owed - total_paid, 0.0)
        progress_percent = (
            100.0 * total_paid / total_owed if total_owed > 0 else 0.0
        )

        data = super().to_dict()
        data.update({
            "borrower_id": self.borrower_id,
            "amount": float(self.amount),
            "interest_rate": float(self.interest_rate),
            "term_months": self.term_months,
            "purpose": self.purpose,
            "status": self.status.value if self.status else None,
            # Real-time figures derived from payments
            "total_interest": round(total_interest, 2),
            "total_owed": round(total_owed, 2),
            "total_paid": round(total_paid, 2),
            "remaining_balance": round(remaining, 2),
            "progress_percent": round(progress_percent, 2),
        })

        if include_payments:
            payments = self.payments.all()
            data["payments"] = [p.to_dict() for p in payments]

        return data

    def update_balance(self):
        """
        Recompute remaining balance and flip loan to PAID when fully repaid.
        Uses total_owed (principal + interest).
        """
        remaining = self.get_remaining_balance()

        if remaining <= 0 and self.status in PAYABLE_STATES:
            self.status = LoanStatus.PAID
            self.save()

        return remaining

    def __repr__(self):
        return f"<Loan {self.id} | {self.status.value if self.status else 'Unknown'}>"