from src.models.notification import Notification
from src.enums import NotificationStatus
from src.extensions import db
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def send_notification(user_id, message):
    """Send a notification to a user."""
    try:
        notification = Notification(
            user_id=user_id,
            message=message,
            status=NotificationStatus.PENDING
        )
        db.session.add(notification)
        db.session.commit()
        logger.info(f"Notification sent to User {user_id}: {message}")
        return success_response(
            data={"notification": notification.to_dict()},
            message="Notification processed successfully"
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error sending notification: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to process notification", status=500)