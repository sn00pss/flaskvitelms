from flask import Blueprint
from flask_jwt_extended import jwt_required
from src.utils.decorators import role_required
from src.controllers.admin_controller import dashboard, get_stats, get_audit_log
import logging

logger = logging.getLogger(__name__)

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
@role_required('admin')
def dashboard_route():
    return dashboard()

@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@role_required('admin')
def stats_route():
    return get_stats()

@admin_bp.route('/audit-log', methods=['GET'])
@jwt_required()
@role_required('admin')
def audit_log_route():
    return get_audit_log()