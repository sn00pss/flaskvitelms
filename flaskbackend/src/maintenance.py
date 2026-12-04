import os
import sys
import logging

project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, project_root)

from src.app import create_app
from src.extensions import db

# Configure basic logging for this script if not already configured
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
logger = logging.getLogger("maintenance")

def reset_database():
    """
    Drops all tables and recreates them. ⚠️ This is a destructive operation.
    """
    confirm = input("🚨 WARNING: This will DELETE ALL DATA in the database. Type 'yes' to continue: ")
    if confirm.lower() != 'yes':
        logger.info("Database reset aborted by user.")
        print("Database reset aborted.")
        return

    app = create_app()
    with app.app_context():
        try:
            logger.info("Connecting to database to reset...")
            logger.debug(f"Database URI: {app.config['SQLALCHEMY_DATABASE_URI']}")
            logger.warning("Dropping all database tables...")
            db.drop_all()
            logger.info("Creating all database tables...")
            db.create_all()
            logger.info("✅ Database has been successfully reset.")
            print("✅ Database has been successfully reset.")
        except Exception as e:
            logger.error(f"❌ An error occurred during database reset: {e}", exc_info=True)
            print(f"❌ An error occurred: {e}")

if __name__ == "__main__":
    reset_database()