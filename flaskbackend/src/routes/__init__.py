import os
import logging

from flask import Blueprint, send_from_directory, current_app, jsonify

from .auth_routes import auth_bp
from .user_routes import user_bp
from .admin_routes import admin_bp
from .loan_routes import loan_bp
from .payment_routes import payment_bp
from .transaction_routes import transaction_bp
from .notification_routes import notification_bp
from .meta_routes import meta_bp
from .report_routes import report_bp
from src.swagger import create_swagger_blueprint, SWAGGER_URL

logger = logging.getLogger(__name__)

static_bp = Blueprint('static_files', __name__)


@static_bp.route('/favicon.ico')
def favicon():
    """Serve favicon; return 204 if missing instead of raising."""
    static_dir = os.path.join(current_app.root_path, 'static')
    favicon_path = os.path.join(static_dir, 'favicon.ico')
    if not os.path.exists(favicon_path):
        return '', 204
    return send_from_directory(
        static_dir, 'favicon.ico', mimetype='image/vnd.microsoft.icon'
    )


def register_routes(app):
    """Register all blueprints. Logs which one fails, if any."""
    blueprints = [
        auth_bp, user_bp, admin_bp,
        loan_bp, payment_bp, transaction_bp,
        notification_bp, meta_bp, report_bp,
        static_bp,
    ]

    for bp in blueprints:
        try:
            app.register_blueprint(bp)
            logger.debug(f"Registered blueprint: {bp.name} -> {bp.url_prefix or '/'}")
        except Exception as e:
            logger.error(
                f"Failed to register blueprint {bp.name}: {e}",
                exc_info=True,
            )
            raise  # re-raise: app won't start cleanly if a route is broken

    # Swagger UI — already has /api/docs prefix baked in.
    # Do NOT pass url_prefix here — that would double it.
    # Only protect in production (dev = public so you can browse docs).
    try:
        protect_swagger = app.config.get('ENVIRONMENT') == 'production'
        swagger_bp = create_swagger_blueprint(protect=protect_swagger)
        app.register_blueprint(swagger_bp)
        logger.debug(
            f"Registered Swagger UI at {SWAGGER_URL} "
            f"(protected: {protect_swagger})"
        )
    except Exception as e:
        logger.error(f"Failed to register Swagger blueprint: {e}", exc_info=True)
        raise

    logger.info("All routes registered – including /api/docs and /favicon.ico")