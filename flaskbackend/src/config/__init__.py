import os
import warnings
from pathlib import Path
from dotenv import load_dotenv
from datetime import timedelta

# ============================
# PATH & ENVIRONMENT SETUP
# ============================

# flaskbackend/src/config/__init__.py → go up to flaskbackend/
basedir = Path(__file__).resolve().parent.parent.parent
load_dotenv(basedir / ".env")

instance_dir = basedir / "instance"


# ============================
# CONFIG CLASS
# ============================

class Config:
    # General
    ENVIRONMENT = os.getenv("FLASK_ENV", "development")
    DEBUG = ENVIRONMENT == "development"

    # --------------------------------------------------
    # Database
    # --------------------------------------------------
    # Prefer DATABASE_URL (Postgres on Render/Heroku)
    # Fallback to SQLite only for local development
    _db_url = os.getenv("DATABASE_URL")

    if _db_url:
        # Older Render/Heroku URLs use postgres://. SQLAlchemy accepts the
        # postgresql:// form and the project includes PostgreSQL drivers.
        if _db_url.startswith("postgres://"):
            _db_url = "postgresql://" + _db_url[len("postgres://"):]
        if ENVIRONMENT == "production" and _db_url.startswith("sqlite:"):
            raise RuntimeError(
                "DATABASE_URL points to SQLite in production. "
                "Set it to your Render PostgreSQL Internal Database URL."
            )
        SQLALCHEMY_DATABASE_URI = _db_url
    else:
        # Local development only
        instance_dir.mkdir(parents=True, exist_ok=True)
        database_path = instance_dir / "lms.db"
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{database_path.as_posix()}"

        if ENVIRONMENT == "production":
            raise RuntimeError(
                "DATABASE_URL is not set! "
                "You must use PostgreSQL (or another server DB) in production. "
                "SQLite is not supported on Render."
            )

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,          # good for Postgres
        "pool_recycle": 300,
    }

    # --------------------------------------------------
    # Security
    # --------------------------------------------------
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY

    if not SECRET_KEY:
        if ENVIRONMENT == "production":
            raise RuntimeError(
                "SECRET_KEY must be set in production! "
                "Add it in the Render Environment Variables."
            )
        warnings.warn("⚠️  Using temporary SECRET_KEY — sessions will reset on restart")
        SECRET_KEY = os.urandom(32).hex()
        JWT_SECRET_KEY = SECRET_KEY

    # JWT expiry (defaults: 1 day access / 30 days refresh)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", 86400))
    )
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv("JWT_REFRESH_TOKEN_EXPIRES", 2592000))
    )

    # --------------------------------------------------
    # Email
    # --------------------------------------------------
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "true").lower() in ("true", "1", "yes")
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", "no-reply@six3zero.com")

    # --------------------------------------------------
    # CORS
    # --------------------------------------------------
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ]

    # --------------------------------------------------
    # Init helper
    # --------------------------------------------------
    @staticmethod
    def init_app(app):
        # Create instance + logs folders only when needed (and only if writable)
        try:
            instance_dir.mkdir(parents=True, exist_ok=True)
            (instance_dir / "logs").mkdir(parents=True, exist_ok=True)
        except OSError as e:
            app.logger.warning(f"Could not create instance/logs directories: {e}")