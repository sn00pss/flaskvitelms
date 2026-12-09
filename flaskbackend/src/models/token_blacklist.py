from src.extensions import db
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)


class TokenBlacklist(db.Model):
    """
    Stores JWT identifiers (jti) that are revoked/blacklisted,
    enabling true logout/invalidation for JWT auth.
    """
    __tablename__ = 'token_blacklist'

    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(64), unique=True, nullable=False, index=True)
    token_type = db.Column(db.String(20), nullable=True)  # was String(10) — "refresh_token" truncated
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    expires_at = db.Column(db.DateTime(timezone=True), nullable=False)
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
            "is_revoked": self.is_revoked,
        }

    @classmethod
    def is_jti_blacklisted(cls, jti: str) -> bool:
        """
        Returns True if the JTI is blacklisted (revoked or expired), else False.
        Called from JWT blocklist loader on every request.
        """
        token = cls.query.filter_by(jti=jti).first()
        if not token:
            return False

        # Row exists → treated as blacklisted (default is_revoked=True)
        if token.is_revoked:
            return True

        # Belt-and-suspenders: if is_revoked was toggled off, still reject expired
        if token.expires_at:
            expires = token.expires_at
            if expires.tzinfo is None:
                # Backwards compat for naive stored timestamps
                expires = expires.replace(tzinfo=timezone.utc)
            if expires < datetime.now(timezone.utc):
                return True

        return False

    @classmethod
    def cleanup_expired_tokens(cls) -> int:
        """
        Remove expired tokens from the blacklist table.
        Best-effort: returns number deleted, never raises.
        """
        try:
            now = datetime.now(timezone.utc)
            # Postgres/MySQL: column is timezone-aware, comparison is clean.
            # SQLite: stored as naive string, so strip tzinfo to match.
            filter_now = now if cls._is_tz_aware_db() else now.replace(tzinfo=None)
            num_deleted = (
                db.session.query(cls)
                .filter(cls.expires_at < filter_now)
                .delete(synchronize_session=False)
            )
            db.session.commit()
            logger.info(f"Cleaned up {num_deleted} expired token(s) from blacklist")
            return num_deleted
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error cleaning up expired tokens: {e}", exc_info=True)
            return 0

    @classmethod
    def _is_tz_aware_db(cls) -> bool:
        """SQLite doesn't support tz-aware DateTime reliably; other DBs do."""
        try:
            return db.engine.dialect.name != "sqlite"
        except Exception:
            return False