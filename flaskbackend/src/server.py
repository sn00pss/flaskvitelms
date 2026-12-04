import os
import sys
import logging
from dotenv import load_dotenv

# ==================================================
# PATH SETUP
# ==================================================

# flaskbackend/ directory root
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.append(project_root)

# Load .env from flaskbackend/.env
env_path = os.path.join(project_root, ".env")
load_dotenv(env_path)

from src.app import create_app

# ==================================================
# LOGGING SETUP
# ==================================================

instance_dir = os.path.join(project_root, "instance")
log_dir = os.path.join(instance_dir, "logs")
os.makedirs(log_dir, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(os.path.join(log_dir, "server.log")),
    ],
)
logger = logging.getLogger(__name__)

# ==================================================
# SERVER CONFIG
# ==================================================

def create_production_server(app):
    """Run production server using Waitress."""
    try:
        from waitress import serve
        host = os.getenv("HOST", "0.0.0.0")
        port = int(os.getenv("PORT", 5000))
        logger.info(f"Starting production server on {host}:{port}")
        serve(app, host=host, port=port)
    except ImportError:
        logger.error("Waitress not installed. Install with: pip install waitress")
        sys.exit(1)
    except Exception as e:
        logger.error(f"Production server error: {e}", exc_info=True)
        sys.exit(1)

def create_development_server(app):
    """Run development server (for local development only)."""
    try:
        host = os.getenv("HOST", "127.0.0.1")
        port = int(os.getenv("PORT", 5000))
        debug = os.getenv("FLASK_ENV", "development") == "development"
        reloader = os.getenv("FLASK_RELOADER", "true").lower() == "true"

        logger.info(f"Starting development server on {host}:{port}")
        logger.info(f"Debug={debug}, Reloader={reloader}")

        app.run(host=host, port=port, debug=debug, use_reloader=reloader)
    except Exception as e:
        logger.error(f"Development server error: {e}", exc_info=True)
        sys.exit(1)

def main():
    """Main entry point."""
    try:
        app = create_app()
        mode = os.getenv("FLASK_ENV", "development").lower()
        logger.info(f"Launching Flask in {mode.upper()} mode")

        # Optional: Add a default index route for health check if not defined in your app factory
        @app.route("/")
        def index():
            return "<h1>Flask backend running!</h1>", 200

        if mode == "production":
            create_production_server(app)
        else:
            create_development_server(app)

    except Exception as e:
        logger.critical(f"Fatal startup error: {e}", exc_info=True)
        sys.exit(1)

if __name__ == "__main__":
    main()