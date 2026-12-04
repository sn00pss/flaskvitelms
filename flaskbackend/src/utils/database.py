"""Database health check and configuration utilities."""
from src.utils.logging import setup_logging
import os
from src.extensions import db

def configure_database(app):
    """Verify database connection."""
    log_path = os.path.join(app.instance_path, 'logs', 'database.log')
    logger = setup_logging(log_path)

    with app.app_context():
        try:
            db.session.execute(db.text("SELECT 1"))
            logger.info("Database connection verified")
        except Exception as e:
            logger.error(f"Database connection failed: {str(e)}", exc_info=True)
            raise RuntimeError("Failed to establish database connection")
        finally:
            db.session.close()