import os
from pathlib import Path
from dotenv import load_dotenv
from datetime import timedelta

# ============================
# PATH & ENVIRONMENT SETUP
# ============================

# Path to: flaskbackend/
basedir = Path(__file__).resolve().parent.parent.parent

# Load .env from the project root (flaskbackend/.env)
load_dotenv(basedir / ".env")

# Ensure instance directory exists
instance_dir = basedir / "instance"
instance_dir.mkdir(exist_ok=True)

# Database location (SQLite)
database_path = instance_dir / "lms.db"

# ============================
# CONFIG CLASS
# ============================

class Config:
    # General
    ENVIRONMENT = os.getenv("FLASK_ENV", "development")
    DEBUG = ENVIRONMENT == "development"

    # Database
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{database_path.as_posix()}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Keys
    SECRET_KEY = os.getenv("SECRET_KEY") or os.urandom(32).hex()
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY

    # JWT Expiration (use timedelta for Flask-JWT-Extended)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", 86400)))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(seconds=int(os.getenv("JWT_REFRESH_TOKEN_EXPIRES", 2592000)))

    # Email
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "true").lower() == "true"
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", "no-reply@six3zero.com")

    # CORS - allow Vite (localhost, 127), LAN access
    CORS_ORIGINS = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        # Add your LAN IP if needed:
        "http://192.168.254.106:3000"
    ]

    @staticmethod
    def init_app(app):
        """Initialize needed folders, logs, etc."""
        (instance_dir / "logs").mkdir(exist_ok=True)