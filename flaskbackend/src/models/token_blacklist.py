from src.extensions import db
from datetime import datetime

class TokenBlacklist(db.Model):
    """
    Stores JWT identifiers (jti) that are revoked/blacklisted,
    allowing true logout/invalidation for JWT auth.
    """
    __tablename__ = 'token_blacklist'

    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(64), unique=True, nullable=False)
    token_type = db.Column(db.String(10), nullable=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)  # Correct FK: 'users.id'
    expires_at = db.Column(db.DateTime, nullable=False)
    is_revoked = db.Column(db.Boolean, nullable=False, default=True)

    user = db.relationship('User', backref='token_blacklist', lazy=True)

    def __repr__(self):
        return f"<TokenBlacklist jti={self.jti} revoked={self.is_revoked}>"

    def to_dict(self):
        return {
            "id": self.id,
            "jti": self.jti,
            "token_type": self.token_type,
            "user_id": self.user_id,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
            "is_revoked": self.is_revoked
        }

    @classmethod
    def is_jti_blacklisted(cls, jti):
        """
        Returns True if JTI is blacklisted (revoked or expired), else False.
        """
        token = cls.query.filter_by(jti=jti).first()
        if not token:
            return False
        # If expires_at is missing (shouldn't be), treat as revoked
        if token.is_revoked:
            return True
        if token.expires_at and token.expires_at < datetime.utcnow():
            return True
        return False

    @classmethod
    def cleanup_expired_tokens(cls):
        """Remove expired tokens from the blacklist table."""
        try:
            num_deleted = db.session.query(cls).filter(cls.expires_at < datetime.utcnow()).delete()
            db.session.commit()
            return num_deleted
        except Exception as e:
            db.session.rollback()
            import logging
            logging.getLogger(__name__).error(f"Error cleaning up expired tokens: {e}", exc_info=True)
            raise