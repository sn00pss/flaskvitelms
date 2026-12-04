from src.models.base import BaseModel
from src.extensions import db
from src.enums import PaymentStatus
from sqlalchemy import Enum
from datetime import datetime

class Payment(BaseModel):
    __tablename__ = 'payments'
    loan_id = db.Column(db.Integer, db.ForeignKey('loans.id'), nullable=False)
    payer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    method = db.Column(db.String(30), nullable=False)
    status = db.Column(Enum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)

    loan = db.relationship('Loan', back_populates='payments')
    payer = db.relationship('User', back_populates='payments')

    def validate(self):
        if self.amount <= 0:
            raise ValueError("Amount must be positive")
        if not self.method:
            raise ValueError("Payment method is required")

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "loan_id": self.loan_id,
            "payer_id": self.payer_id,
            "amount": self.amount,
            "method": self.method,
            "status": self.status.name if self.status else None,
        })
        return data

    def __repr__(self):
        return f'<Payment {self.id} | {self.status.name if self.status else self.status} | {self.amount} for Loan {self.loan_id}>'