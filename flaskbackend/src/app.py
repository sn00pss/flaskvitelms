# flaskbackend/src/app.py
import os
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path
from dotenv import load_dotenv

from flask import Flask
from src.swagger import register_swagger_commands
from src.extensions import db, jwt, mail, cors, limiter, migrate
from src.routes import register_routes
from src.config import Config
from src.utils.jwt_handler import configure_jwt
from src.utils.error_handlers import register_error_handlers
from src.utils.rate_limiting import configure_limiter
from src.cli import register_cli                    # ← NEW

project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / ".env")


def create_app(config_class=Config):
    app = Flask(
        __name__,
        instance_path=str(project_root / "instance"),
        instance_relative_config=True,
    )
    app.config.from_object(config_class)
    config_class.init_app(app)

    logs_dir = Path(app.instance_path) / "logs"
    logs_dir.mkdir(parents=True, exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    mail.init_app(app)

    configure_jwt(jwt)
    register_error_handlers(app)

    raw_origins = app.config.get(
        "CORS_ORIGINS", "http://localhost:3000,http://localhost:5173"
    )
    if isinstance(raw_origins, str):
        allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
    else:
        allowed_origins = list(raw_origins)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": allowed_origins}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    )

    register_routes(app)
    register_swagger_commands(app)
    register_cli(app)                               # ← NEW

    if limiter:
        configure_limiter(limiter, app)
        limiter.init_app(app)

    if not app.debug:
        log_path = logs_dir / "server.log"
        file_handler = RotatingFileHandler(
            log_path, maxBytes=10240, backupCount=10
        )
        file_handler.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s")
        )
        file_handler.setLevel(logging.INFO)
        app.logger.addHandler(file_handler)
        app.logger.setLevel(logging.INFO)

    app.logger.info(
        "Flask app created. ENV: %s | Debug: %s",
        app.config.get("ENVIRONMENT"),
        app.debug,
    )
    return app


if __name__ == "__main__":
    app = create_app()
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=app.config.get("DEBUG", False),
    )