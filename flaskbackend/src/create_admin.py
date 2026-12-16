import os
import sys
import logging
from getpass import getpass
from dotenv import load_dotenv

# Ensure project root is in sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, PROJECT_ROOT)

# Load .env (config/__init__.py also does this, but explicit is safer for CLI scripts)
load_dotenv(os.path.join(PROJECT_ROOT, ".env"))

# Configure logging so we see output
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("create_admin")

from src.app import create_app
from src.models.user import User
from src.extensions import db
from src.utils.validators import validate_password, validate_email


def create_admin_user():
    """
    Creates an administrative user using credentials from environment
    variables or interactive prompts.
    """
    app = create_app()
    with app.app_context():
        logger.info("Starting admin user creation process...")

        try:
            # 1. Get credentials
            admin_email = (os.getenv("ADMIN_EMAIL") or input("Enter admin email: ")).strip()
            admin_password = (os.getenv("ADMIN_PASSWORD") or getpass("Enter admin password: ")).strip()
            admin_name = (os.getenv("ADMIN_NAME") or "Administrator").strip()

            # 2. Validate inputs
            if not admin_email or not admin_password or not admin_name:
                logger.error("Admin email, password, and name cannot be empty.")
                return

            if not validate_email(admin_email):
                logger.error(f"Invalid email format: {admin_email}")
                return

            if not validate_password(admin_password):
                logger.error(
                    "Password does not meet requirements "
                    "(8+ chars, uppercase, lowercase, digit)."
                )
                return

            # 3. Check for existing user
            if User.query.filter_by(email=admin_email).first():
                logger.warning(f"User with email '{admin_email}' already exists. Aborting.")
                return

            # 4. Create admin user
            admin = User(
                email=admin_email,
                name=admin_name,
                role="admin",
                is_verified=True,
                is_active=True,
            )
            admin.set_password(admin_password)

            db.session.add(admin)
            db.session.commit()

            logger.info(f"Admin user '{admin_email}' created successfully.")
            print(f"[OK] Admin user '{admin_email}' created successfully.")

        except Exception as e:
            logger.error(f"Failed to create admin user: {e}", exc_info=True)
            db.session.rollback()
            print(f"[ERROR] Failed to create admin user: {e}")


if __name__ == "__main__":
    create_admin_user()