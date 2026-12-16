from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_caching import Cache
from flask_migrate import Migrate

db = SQLAlchemy()
mail = Mail()
jwt = JWTManager()
cors = CORS()
cache = Cache()
migrate = Migrate()

# Limiter is optional
try:
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address

    def _rate_limit_key():
        """Key by user ID if authenticated, IP otherwise."""
        try:
            from flask_jwt_extended import get_jwt_identity
            uid = get_jwt_identity()
            if uid:
                return f"user:{uid}"
        except Exception:
            pass
        return get_remote_address()

    # NOTE: default_limits intentionally NOT set here.
    # The actual limits are set per-environment in rate_limiting.py via
    # RATELIMIT_DEFAULT config. Keep this as a safe fallback only.
    limiter = Limiter(
        key_func=_rate_limit_key,
    )
except ImportError:
    limiter = None

__all__ = ["db", "mail", "jwt", "cors", "cache", "migrate", "limiter"]