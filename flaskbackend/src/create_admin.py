import os
import sys
import logging
from getpass import getpass
from dotenv import load_dotenv

# Always look for .env in flaskbackend/
env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '.env'))
if os.path.exists(env_path):
    load_dotenv(env_path)
# No warning if .env is missing; environment variables can be set elsewhere

# Ensure project root is in sys.path for imports
sys.path.insert(0, os.path.dirname(env_path))

from src.app import create_app
from src.models.user import User
from src.extensions import db

logger = logging.getLogger("werkzeug")

def create_admin_user():
    """
    Creates an administrative user using credentials from environment
    variables or interactive prompts.
    """
    app = create_app()
    with app.app_context():
        logger.info("Starting admin user creation process...")

        try:
            # 1. Get credentials securely
            admin_email = os.getenv("ADMIN_EMAIL") or input("Enter admin email: ").strip()
            admin_password = os.getenv("ADMIN_PASSWORD") or getpass("Enter admin password: ").strip()
            admin_name = os.getenv("ADMIN_NAME", "Administrator").strip()

            # 2. Validate inputs
            if not admin_email or not admin_password or not admin_name:
                logger.error("Admin email, password, and name cannot be empty.")
                print("Admin email, password, and name cannot be empty.")
                return

            if User.query.filter_by(email=admin_email).first():
                logger.warning(f"User with email '{admin_email}' already exists. Aborting.")
                print(f"User with email '{admin_email}' already exists. Aborting.")
                return

            # 3. Create and save the admin user
            admin = User(
                email=admin_email,
                name=admin_name,
                role='admin',
                is_verified=True,
                is_active=True
            )
            admin.set_password(admin_password)

            db.session.add(admin)
            db.session.commit()

            logger.info(f"✅ Admin user '{admin_email}' created successfully!")
            print(f"✅ Admin user '{admin_email}' created successfully!")

        except Exception as e:
            logger.error(f"❌ Failed to create admin user: {e}", exc_info=True)
            db.session.rollback()
            print(f"❌ Failed to create admin user: {e}")

if __name__ == "__main__":
    create_admin_user()