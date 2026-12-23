import os
import warnings
from pathlib import Path
from datetime import timedelta, datetime
from dotenv import load_dotenv

# ============================
# PATH & ENVIRONMENT SETUP
# ============================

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
    _db_url = os.getenv("DATABASE_URL")

    if _db_url:
        if _db_url.startswith("postgres://"):
            _db_url = "postgresql://" + _db_url[len("postgres://"):]
        if ENVIRONMENT == "production" and _db_url.startswith("sqlite:"):
            raise RuntimeError(
                "DATABASE_URL points to SQLite in production. "
                "Set it to your Render PostgreSQL Internal Database URL."
            )
        SQLALCHEMY_DATABASE_URI = _db_url
    else:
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
        "pool_pre_ping": True,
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
    elif ENVIRONMENT == "production" and not os.getenv("JWT_SECRET_KEY"):
        warnings.warn(
            "⚠️  JWT_SECRET_KEY not set — falling back to SECRET_KEY. "
            "Set a separate JWT_SECRET_KEY for safer rotation."
        )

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
    # Scheduled reports
    # --------------------------------------------------
    REPORT_RECIPIENTS = os.getenv("REPORT_RECIPIENTS", "")

    # --------------------------------------------------
    # Frontend & links (used by email templates)
    # --------------------------------------------------
    FRONTEND_URL = os.getenv(
        "FRONTEND_URL", "http://localhost:5173"
    ).rstrip("/")

    LOGO_URL = os.getenv("LOGO_URL", "")

    CURRENT_YEAR = os.getenv("CURRENT_YEAR", str(datetime.now().year))

    # --------------------------------------------------
    # CORS
    # --------------------------------------------------
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173",
        ).split(",")
        if origin.strip()
    ]

    # --------------------------------------------------
    # File uploads (Phase 3 will use these)
    # --------------------------------------------------
    UPLOAD_FOLDER = str(instance_dir / "uploads")
    MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10 MB per request

    # --------------------------------------------------
    # Init helper
    # --------------------------------------------------
    @staticmethod
    def init_app(app):
        try:
            instance_dir.mkdir(parents=True, exist_ok=True)
            (instance_dir / "logs").mkdir(parents=True, exist_ok=True)
            (instance_dir / "uploads").mkdir(parents=True, exist_ok=True)
            (instance_dir / "uploads" / "borrowers").mkdir(parents=True, exist_ok=True)
        except OSError as e:
            app.logger.warning(f"Could not create instance/logs directories: {e}")