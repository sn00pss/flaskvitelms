from flask import Blueprint
from src.controllers.notification_controller import get_notifications

notification_bp = Blueprint('notification', __name__, url_prefix='/api/notifications')

@notification_bp.route('', methods=['GET'])
def get_notifications_route():
    return get_notifications()