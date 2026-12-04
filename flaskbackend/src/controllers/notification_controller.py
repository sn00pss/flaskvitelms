from src.models.notification import Notification
from src.utils.response import success_response

def get_notifications(user_id, page=1, per_page=20, unread_only=False):
    query = Notification.query.filter_by(user_id=user_id)
    if unread_only:
        query = query.filter_by(status='UNREAD')
    notifications = query.order_by(Notification.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    return success_response(data={
        'notifications': [n.to_dict() for n in notifications.items],
        'pagination': {
            'total': notifications.total,
            'pages': notifications.pages,
            'current_page': notifications.page,
            'per_page': notifications.per_page,
            'has_next': notifications.has_next,
            'has_prev': notifications.has_prev
        }
    })