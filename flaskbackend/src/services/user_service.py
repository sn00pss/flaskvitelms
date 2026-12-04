from src.models.user import User
from src.extensions import db
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def create_user(name, email, password, role="user"):
    """Create a new user."""
    try:
        if User.query.filter_by(email=email).first():
            return error_response('email_exists', "Email already registered", 400)

        if role not in ("user", "admin", "staff"):
            return error_response("invalid_role", "Role must be user, admin, or staff", 400)

        user = User(name=name, email=email, role=role, is_active=True)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        logger.info(f"User created: {email}")
        return success_response(data={"user": user.to_dict()}, message="User registered successfully", status=201)
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating user: {str(e)}", exc_info=True)
        return error_response("server_error", "Failed to create user", 500)

def update_user(user_id, data):
    """Update user details."""
    try:
        user = User.query.get_or_404(user_id)

        if "name" in data:
            user.name = data["name"].strip()
        if "email" in data:
            if User.query.filter(User.email == data["email"], User.id != user_id).first():
                return error_response("email_exists", "Email already in use", 400)
            user.email = data["email"]
        if "role" in data:
            if data["role"] not in ("user", "admin", "staff"):
                return error_response("invalid_role", "Role must be user, admin, or staff", 400)
            user.role = data["role"]
        if "password" in data:
            user.set_password(data["password"])
        if "is_verified" in data:
            user.is_verified = bool(data["is_verified"])
        if "is_active" in data:
            user.is_active = bool(data["is_active"])

        db.session.commit()
        logger.info(f"User {user_id} updated")
        return success_response(data={"user": user.to_dict()}, message="User updated successfully", status=200)
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error updating user: {str(e)}", exc_info=True)
        return error_response("server_error", "Failed to update user", 500)

def deactivate_user(user_id):
    """Deactivate or activate a user account."""
    try:
        user = User.query.get_or_404(user_id)
        user.is_active = not user.is_active
        db.session.commit()
        status = "deactivated" if not user.is_active else "activated"
        logger.info(f"User {user_id} {status}")
        return success_response(
            data={"user": user.to_dict()},
            message=f"User {status} successfully",
            status=200
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deactivating user: {str(e)}", exc_info=True)
        return error_response("server_error", "Failed to deactivate user", 500)