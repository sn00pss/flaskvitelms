from src.models.base import BaseModel
from src.extensions import db
from src.enums import TransactionType, PaymentStatus
from sqlalchemy import Enum
import uuid

class Transaction(BaseModel):
    __tablename__ = 'transactions'

    loan_id = db.Column(db.Integer, db.ForeignKey('loans.id'), nullable=False)
    payer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    transaction_type = db.Column(Enum(TransactionType), nullable=False)
    reference = db.Column(db.String(100), nullable=True, default=lambda: str(uuid.uuid4()))
    status = db.Column(Enum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False)

    loan = db.relationship('Loan', back_populates='transactions')
    payer = db.relationship('User', back_populates='transactions')

    def validate(self):
        if self.amount <= 0:
            raise ValueError("Amount must be positive")
        if not self.reference:
            raise ValueError("Reference is required")

    def to_dict(self):
        base_dict = super().to_dict()
        base_dict.update({
            'loan_id': self.loan_id,
            'payer_id': self.payer_id,
            'amount': float(self.amount),
            'transaction_type': self.transaction_type.name if self.transaction_type else None,
            'status': self.status.name if self.status else None,
            'reference': self.reference,
        })
        return base_dict

    def __repr__(self):
        return f'<Transaction {self.id} | {self.transaction_type.name if self.transaction_type else self.transaction_type} | {self.amount} | Loan {self.loan_id}>'
