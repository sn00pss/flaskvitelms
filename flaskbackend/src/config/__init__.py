import os
import warnings
from pathlib import Path
from dotenv import load_dotenv
from datetime import timedelta

# ============================
# PATH & ENVIRONMENT SETUP
# ============================

basedir = Path(__file__).resolve().parent.parent.parent
load_dotenv(basedir / ".env")

instance_dir = basedir / "instance"
instance_dir.mkdir(exist_ok=True)

database_path = instance_dir / "lms.db"


# ============================
# CONFIG CLASS
# ============================

class Config:
    # General
    ENVIRONMENT = os.getenv("FLASK_ENV", "development")
    DEBUG = ENVIRONMENT == "development"

    # Database — .env can override for production (Postgres, MySQL, etc.)
    _db_url = os.getenv("DATABASE_URL", f"sqlite:///{database_path.as_posix()}")
    if _db_url.startswith("postgres://"):
        # Heroku/Render give "postgres://" but SQLAlchemy 2.0 wants "postgresql://"
        _db_url = _db_url.replace("postgres://", "postgresql://", 1)
    SQLALCHEMY_DATABASE_URI = _db_url
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Keys — MUST be set in production
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", SECRET_KEY)

    if not SECRET_KEY:
        if ENVIRONMENT == "production":
            raise RuntimeError(
                "SECRET_KEY must be set in production! Set it in .env or environment variables."
            )
        warnings.warn("⚠️  Using random SECRET_KEY — sessions reset on restart!")
        SECRET_KEY = os.urandom(32).hex()
        JWT_SECRET_KEY = SECRET_KEY

    # JWT expiry
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", 86400))
    )
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_REFRESH_TOKEN_EXPIRES", 2592000))
    )

    # Email
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "true").lower() == "true"
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", "no-reply@six3zero.com")

    # CORS — comma-separated in .env
    CORS_ORIGINS = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")

    @staticmethod
    def init_app(app):
        try:
            (instance_dir / "logs").mkdir(parents=True, exist_ok=True)
        except OSError as e:
            app.logger.error(f"Could not create logs directory: {e}")