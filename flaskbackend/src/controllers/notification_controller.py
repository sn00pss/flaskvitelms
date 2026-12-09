from flask_jwt_extended import get_jwt

from src.models.notification import Notification
from src.enums import NotificationStatus
from src.extensions import db
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

MAX_PAGE_SIZE = 100


def get_notifications(user_id, page=1, per_page=20, unread_only=False):
    # Cap page size
    per_page = min(max(int(per_page), 1), MAX_PAGE_SIZE)
    page = max(int(page), 1)

    query = Notification.query.filter_by(user_id=int(user_id))
    if unread_only:
        # Use the enum MEMBER (not string) — SQLAlchemy handles .value internally
        query = query.filter_by(status=NotificationStatus.UNREAD)

    pagination = (
        query
        .order_by(Notification.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return success_response(data={
        'notifications': [n.to_dict() for n in pagination.items],
        'pagination': {
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': pagination.page,
            'per_page': pagination.per_page,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev,
        },
    })


def get_notification_details(user_id, notification_id):
    """Fetch a single notification; requires ownership."""
    notification = db.session.get(Notification, notification_id)
    if not notification:
        return error_response('not_found', "Notification not found", 404)

    if notification.user_id != int(user_id):
        return error_response('forbidden', "You do not have access to this notification", 403)

    return success_response(data={"notification": notification.to_dict()})


def mark_notification_read(user_id, notification_id):
    """Mark a notification as read; requires ownership."""
    notification = db.session.get(Notification, notification_id)
    if not notification:
        return error_response('not_found', "Notification not found", 404)

    if notification.user_id != int(user_id):
        return error_response('forbidden', "You do not have access to this notification", 403)

    if notification.status == NotificationStatus.READ:
        return success_response(
            data={"notification": notification.to_dict()},
            message="Notification already marked as read",
        )

    notification.status = NotificationStatus.READ
    db.session.commit()
    return success_response(
        data={"notification": notification.to_dict()},
        message="Notification marked as read",
    )