from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_caching import Cache

# Initialize Flask extensions (singletons, but not bound to app yet)
db = SQLAlchemy()
mail = Mail()
jwt = JWTManager()
cors = CORS()
cache = Cache()

# Limiter is optional (development setups may not always have it)
try:
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address
    limiter = Limiter(
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"]
    )
except ImportError:
    limiter = None  # Limiter is optional

# Optional: __all__ for explicit imports elsewhere
__all__ = ["db", "mail", "jwt", "cors", "cache", "limiter"]