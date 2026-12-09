import os
import logging
from logging.handlers import RotatingFileHandler
from dotenv import load_dotenv

from src.swagger import register_swagger_commands
from flask import Flask
from src.extensions import db, jwt, mail, cors, limiter, migrate
from src.routes import register_routes
from src.config import Config
from src.utils.jwt_handler import configure_jwt
from src.utils.error_handlers import register_error_handlers
from src.utils.rate_limiting import configure_limiter

project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
env_path = os.path.join(project_root, ".env")
load_dotenv(env_path)


def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    os.makedirs(os.path.join(app.instance_path, "logs"), exist_ok=True)

    # ============================================================
    # Initialize Flask extensions
    # ============================================================
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    mail.init_app(app)

    # ============================================================
    # JWT callbacks + error handlers
    # ============================================================
    configure_jwt(jwt)
    register_error_handlers(app)

    # ============================================================
    # CORS
    # ============================================================
    allowed_origins = app.config.get("CORS_ORIGINS", ["http://localhost:3000"])
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": allowed_origins}},
        supports_credentials=True,
    )

    # ============================================================
    # Routes + Swagger CLI (MUST run BEFORE configure_limiter)
    # ============================================================
    register_routes(app)
    register_swagger_commands(app)

    # ============================================================
    # Rate limiting (AFTER routes — needs to look up endpoint names)
    # ============================================================
    if limiter:
        configure_limiter(limiter, app)   # sets config + exemptions
        limiter.init_app(app)              # enables the limiter

    # ============================================================
    # Production logging
    # ============================================================
    if not app.debug:
        log_path = os.path.join(app.instance_path, "logs", "server.log")
        file_handler = RotatingFileHandler(log_path, maxBytes=10240, backupCount=10)
        file_handler.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s")
        )
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        app.logger.setLevel(logging.INFO)

    print(f"Flask app created. ENV: {app.config.get('ENVIRONMENT')} | Debug: {app.debug}")
    return app


if __name__ == "__main__":
    app = create_app()
    app.run(
        host="0.0.0.0",
        port=app.config.get("PORT", 5000),
        debug=app.config.get("DEBUG", True),
    )