from flask import current_app, render_template
from flask_mail import Message
from src.extensions import mail
from threading import Thread
import logging
import re

logger = logging.getLogger(__name__)

def is_valid_email(email):
    """Validate email format using regex."""
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(email_pattern, email.strip())) if isinstance(email, str) else False

def send_async_email(app, msg):
    """Send email asynchronously with application context."""
    with app.app_context():
        try:
            mail.send(msg)
            logger.info(f"Email sent to {msg.recipients}: {msg.subject}")
        except Exception as e:
            logger.error(f"Email error for {msg.recipients}: {str(e)}", exc_info=True)

def send_verification_email(user):
    """Send verification email."""
    try:
        app = current_app._get_current_object()
        frontend_url = app.config.get('FRONTEND_URL', 'http://localhost:3000')
        logo_url = app.config.get('LOGO_URL', '')

        if not is_valid_email(user.email):
            logger.error(f"Invalid email address: {user.email}")
            return {"status": "error", "message": "Invalid email address", "data": {"error": {"code": "invalid_email"}}}
        if user.is_verified:
            logger.info(f"User {user.email} is already verified")
            return {"status": "success", "message": "User is already verified", "data": {}}
        if not user.verification_token:
            logger.error(f"No verification token for user {user.email}")
            return {"status": "error", "message": "Verification token missing", "data": {"error": {"code": "token_missing"}}}
        verification_url = f"{frontend_url}/verify-email/{user.verification_token}"
        expiration_time = user.verification_token_expires_at.strftime("%B %d, %Y %I:%M %p UTC") if user.verification_token_expires_at else "24 hours from now"
        msg = Message(
            subject="Verify Your Email for SIX3ZERO LMS",
            sender=app.config['MAIL_DEFAULT_SENDER'],
            recipients=[user.email],
            html=render_template(
                'emails/verify_email.html',
                name=user.name,
                subject="Verify Your Email for SIX3ZERO LMS",
                verify_url=verification_url,
                expiration_time=expiration_time,
                current_year=app.config.get('CURRENT_YEAR', '2025'),
                logo_url=logo_url
            )
        )
        logger.info(f"Initiating verification email to {user.email}")
        Thread(target=send_async_email, args=(app, msg)).start()
        return {"status": "success", "message": "Verification email sent", "data": {}}
    except Exception as e:
        logger.error(f"Verification email error for {user.email}: {str(e)}", exc_info=True)
        return {"status": "error", "message": "Failed to send verification email", "data": {"error": {"code": "server_error"}}}

def send_password_reset_email(user):
    """Send password reset email."""
    try:
        app = current_app._get_current_object()
        frontend_url = app.config.get('FRONTEND_URL', 'http://localhost:3000')
        logo_url = app.config.get('LOGO_URL', '')
        if not is_valid_email(user.email):
            logger.error(f"Invalid email address: {user.email}")
            return {"status": "error", "message": "Invalid email address", "data": {"error": {"code": "invalid_email"}}}
        if not user.reset_token:
            logger.error(f"No reset token for user {user.email}")
            return {"status": "error", "message": "Reset token missing", "data": {"error": {"code": "token_missing"}}}
        reset_url = f"{frontend_url}/reset-password/{user.reset_token}"
        expiration_time = user.reset_token_expires_at.strftime("%B %d, %Y %I:%M %p UTC") if user.reset_token_expires_at else "1 hour from now"
        msg = Message(
            subject="SIX3ZERO LMS Password Reset Request",
            sender=app.config['MAIL_DEFAULT_SENDER'],
            recipients=[user.email],
            html=render_template(
                'emails/reset_password.html',
                name=user.name,
                subject="SIX3ZERO LMS Password Reset Request",
                reset_url=reset_url,
                expiration_time=expiration_time,
                current_year=app.config.get('CURRENT_YEAR', '2025'),
                logo_url=logo_url
            )
        )
        logger.info(f"Initiating password reset email to {user.email}")
        Thread(target=send_async_email, args=(app, msg)).start()
        return {"status": "success", "message": "Password reset email sent", "data": {}}
    except Exception as e:
        logger.error(f"Password reset email error for {user.email}: {str(e)}", exc_info=True)
        return {"status": "error", "message": "Failed to send password reset email", "data": {"error": {"code": "server_error"}}}

def send_general_notification_email(recipient_email, subject, message_body, action_url=None, action_text=None, recipient_name=""):
    """Send a general notification email."""
    try:
        app = current_app._get_current_object()
        logo_url = app.config.get('LOGO_URL', '')
        if not is_valid_email(recipient_email):
            logger.error(f"Invalid email address: {recipient_email}")
            return {"status": "error", "message": "Invalid email address", "data": {"error": {"code": "invalid_email"}}}
        msg = Message(
            subject=subject,
            sender=app.config['MAIL_DEFAULT_SENDER'],
            recipients=[recipient_email],
            html=render_template(
                'emails/notification_email.html',
                name=recipient_name or "User",
                subject=subject,
                message=message_body,
                action_url=action_url,
                action=action_text,
                current_year=app.config.get('CURRENT_YEAR', '2025'),
                logo_url=logo_url
            )
        )
        logger.info(f"Initiating general notification email to {recipient_email}: {subject}")
        Thread(target=send_async_email, args=(app, msg)).start()
        return {"status": "success", "message": "Notification email sent", "data": {}}
    except Exception as e:
        logger.error(f"Notification email error for {recipient_email}: {str(e)}", exc_info=True)
        return {"status": "error", "message": "Failed to send notification email", "data": {"error": {"code": "server_error"}}}