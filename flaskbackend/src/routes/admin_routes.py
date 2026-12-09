from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.utils.decorators import role_required
from src.controllers.admin_controller import dashboard, get_stats, get_audit_log
import logging

logger = logging.getLogger(__name__)

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_bp.route('/dashboard', methods=['GET'])
@jwt_required()
@role_required('admin')
def dashboard_route():
    return dashboard(get_jwt_identity())


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@role_required('admin')
def stats_route():
    return get_stats()


@admin_bp.route('/audit-log', methods=['GET'])
@jwt_required()
@role_required('admin')
def audit_log_route():
    page = request.args.get('page', default=1, type=int)
    per_page = request.args.get('per_page', default=20, type=int)
    action = request.args.get('action', default=None, type=str)
    user_id = request.args.get('user_id', default=None, type=int)
    return get_audit_log(page, per_page, action, user_id)