from src.models.base import BaseModel
from src.extensions import db
from src.enums import TransactionType, TransactionStatus
from sqlalchemy import Enum
import uuid


class Transaction(BaseModel):
    __tablename__ = 'transactions'

    loan_id = db.Column(db.Integer, db.ForeignKey('loans.id'), nullable=False)
    payer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    transaction_type = db.Column(
        Enum(TransactionType, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
    )
        
    reference = db.Column(db.String(100), unique=True, nullable=False, default=lambda: str(uuid.uuid4()))
    
    status = db.Column(
        Enum(TransactionStatus, values_callable=lambda x: [e.value for e in x]),
        default=TransactionStatus.PENDING,
        nullable=False,
    )

    loan = db.relationship('Loan', back_populates='transactions')
    payer = db.relationship('User', back_populates='transactions')

    def validate(self):
        if self.amount is None or self.amount <= 0:
            raise ValueError("Amount must be positive")
        if not self.reference:
            raise ValueError("Reference is required")

    def to_dict(self):
        base_dict = super().to_dict()
        base_dict.update({
            'loan_id': self.loan_id,
            'payer_id': self.payer_id,
            'amount': float(self.amount),
            'transaction_type': self.transaction_type.value if self.transaction_type else None,
            'status': self.status.value if self.status else None,
            'reference': self.reference,
        })
        return base_dict

    def __repr__(self):
        return (
            f"<Transaction {self.id} | "
            f"{self.transaction_type.value if self.transaction_type else self.transaction_type} | "
            f"{self.amount} | Loan {self.loan_id}>"
        )