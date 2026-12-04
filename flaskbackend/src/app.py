import os
import logging
from logging.handlers import RotatingFileHandler
from dotenv import load_dotenv

# Import swagger CLI before app creation
from src.swagger import register_swagger_commands

from flask import Flask
from src.extensions import db, jwt, mail, cors, limiter
from src.routes import register_routes
from src.config import Config

# Load .env from flaskbackend/
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
env_path = os.path.join(project_root, ".env")
load_dotenv(env_path)

def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    # Ensure instance folders exist
    os.makedirs(os.path.join(app.instance_path, "logs"), exist_ok=True)

    # -----------------------------
    # Initialize Flask Extensions
    # -----------------------------
    db.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)

    # ✅ ENABLE CORS
    allowed_origins = app.config.get("CORS_ORIGINS", ["http://localhost:3000"])
    cors.init_app(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

    # Optional: Enable rate limiting
    if limiter:
        limiter.init_app(app)

    # -----------------------------
    # Register Routes + Swagger CLI
    # -----------------------------
    register_routes(app)
    register_swagger_commands(app)

    # -----------------------------
    # Logging for production
    # -----------------------------
    if not app.debug:
        log_path = os.path.join(app.instance_path, "logs", "server.log")
        file_handler = RotatingFileHandler(log_path, maxBytes=10240, backupCount=10)
        file_handler.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s")
        )
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        app.logger.setLevel(logging.INFO)

    # -----------------------------
    # Auto-create tables in dev
    # -----------------------------
    if app.config.get("ENVIRONMENT", "development") != "production":
        with app.app_context():
            db.create_all()

    print(f"✅ Flask app created. ENV: {app.config.get('ENVIRONMENT')} | Debug: {app.debug}")
    return app

if __name__ == "__main__":
    app = create_app()
    app.run(
        host="0.0.0.0",
        port=app.config.get("PORT", 5000),
        debug=app.config.get("DEBUG", True),
    )