from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.controllers.notification_controller import (
    get_notifications, get_notification_details, mark_notification_read,
)

notification_bp = Blueprint('notification', __name__, url_prefix='/api/notifications')


@notification_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications_route():
    page = request.args.get('page', default=1, type=int)
    per_page = request.args.get('per_page', default=20, type=int)
    unread_only = request.args.get('unread_only', default='false', type=str).lower() == 'true'
    return get_notifications(get_jwt_identity(), page, per_page, unread_only)


@notification_bp.route('/<int:notification_id>', methods=['GET'])
@jwt_required()
def get_notification_details_route(notification_id):
    return get_notification_details(get_jwt_identity(), notification_id)


@notification_bp.route('/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read_route(notification_id):
    return mark_notification_read(get_jwt_identity(), notification_id)