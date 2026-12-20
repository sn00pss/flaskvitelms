# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\user.py
from src.extensions import db
from src.models.base import BaseModel
from werkzeug.security import generate_password_hash, check_password_hash
import uuid


class User(BaseModel):
    __tablename__ = 'users'

    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    name = db.Column(db.String(50), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='user', nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    is_verified = db.Column(db.Boolean, default=False, nullable=False)
    verification_token = db.Column(db.String(128), nullable=True, unique=True)
    reset_token = db.Column(db.String(128), nullable=True, unique=True)
    last_login = db.Column(db.DateTime, nullable=True)
    # created_at / updated_at inherited from BaseModel

    # ⬇️ UPDATED: Loan.user_id is the user → loan link (optional).
    # The primary link is now Loan.borrower_id → borrowers.id
    loans = db.relationship(
        'Loan',
        back_populates='user',
        lazy='dynamic',
        foreign_keys='Loan.user_id',
    )
    payments = db.relationship('Payment', back_populates='payer', lazy='dynamic')
    transactions = db.relationship('Transaction', back_populates='payer', lazy='dynamic')

    # --- Password management ---

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    # --- Email verification ---

    def generate_verification_token(self):
        self.verification_token = str(uuid.uuid4())

    def clear_verification_token(self):
        self.verification_token = None

    @staticmethod
    def verify_email_token(token):
        return User.query.filter_by(verification_token=token).first()

    # --- Password reset ---

    def generate_reset_token(self):
        self.reset_token = str(uuid.uuid4())

    def clear_reset_token(self):
        self.reset_token = None

    @staticmethod
    def verify_reset_token(token):
        return User.query.filter_by(reset_token=token).first()

    # --- Serialization ---

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "email": self.email,
            "name": self.name,
            "role": self.role,
            "is_active": self.is_active,
            "is_verified": self.is_verified,
            "last_login": self.last_login.isoformat() if self.last_login else None,
        })
        return data

    def __repr__(self):
        return f"<User {self.id} | {self.email} | {self.role}>"