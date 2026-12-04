from src.extensions import db
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
import datetime

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(50), nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    role = db.Column(db.String(20), default='user')
    is_active = db.Column(db.Boolean, default=True)
    is_verified = db.Column(db.Boolean, default=False)
    verification_token = db.Column(db.String(128), nullable=True)
    reset_token = db.Column(db.String(128), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    last_login = db.Column(db.DateTime, nullable=True)

    # Relationships
    loans = db.relationship('Loan', back_populates='borrower', lazy='dynamic')
    payments = db.relationship('Payment', back_populates='payer', lazy='dynamic')
    transactions = db.relationship('Transaction', back_populates='payer', lazy='dynamic')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def generate_verification_token(self):
        self.verification_token = str(uuid.uuid4())

    def clear_verification_token(self):
        self.verification_token = None

    def generate_reset_token(self):
        self.reset_token = str(uuid.uuid4())

    def clear_reset_token(self):
        self.reset_token = None

    @staticmethod
    def verify_email_token(token):
        return User.query.filter_by(verification_token=token).first()

    @staticmethod
    def verify_reset_token(token):
        return User.query.filter_by(reset_token=token).first()

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "role": self.role,
            "is_active": self.is_active,
            "is_verified": self.is_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "last_login": self.last_login.isoformat() if self.last_login else None
        }