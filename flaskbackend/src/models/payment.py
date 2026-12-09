from src.models.base import BaseModel
from src.extensions import db
from src.enums import PaymentStatus
from sqlalchemy import Enum


class Payment(BaseModel):
    __tablename__ = 'payments'

    loan_id = db.Column(db.Integer, db.ForeignKey('loans.id'), nullable=False)
    payer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    method = db.Column(db.String(30), nullable=False)
    status = db.Column(
        Enum(PaymentStatus, values_callable=lambda x: [e.value for e in x]),
        default=PaymentStatus.PENDING,
        nullable=False,
    )
        
    transaction_reference = db.Column(db.String(50), unique=True, nullable=True)

    loan = db.relationship('Loan', back_populates='payments')
    payer = db.relationship('User', back_populates='payments')

    def validate(self):
        if self.amount is None or self.amount <= 0:
            raise ValueError("Amount must be positive")
        if not self.method:
            raise ValueError("Payment method is required")

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "loan_id": self.loan_id,
            "payer_id": self.payer_id,
            "amount": float(self.amount),
            "method": self.method,
            "status": self.status.value if self.status else None,
            "transaction_reference": self.transaction_reference,
        })
        return data

    def __repr__(self):
        return (
            f"<Payment {self.id} | "
            f"{self.status.value if self.status else self.status} | "
            f"{self.amount} for Loan {self.loan_id}>"
        )