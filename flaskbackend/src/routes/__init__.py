from flask import Blueprint, send_from_directory, current_app
import os
import logging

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
    return send_from_directory(
        os.path.join(current_app.root_path, 'static'),
        'favicon.ico',
        mimetype='image/vnd.microsoft.icon'
    )

def register_routes(app):
    blueprints = [
        auth_bp, user_bp, admin_bp,
        loan_bp, payment_bp, transaction_bp,
        notification_bp, meta_bp, report_bp,
        static_bp
    ]
    for bp in blueprints:
        app.register_blueprint(bp)
    app.register_blueprint(create_swagger_blueprint(), url_prefix=SWAGGER_URL)
    logger.info("All routes registered – including /api/docs and /favicon.ico")