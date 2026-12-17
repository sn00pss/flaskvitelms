from src.models.user import User
from src.extensions import db
from src.utils.response import success_response, error_response
from src.utils.validators import validate_name, validate_email, validate_password
from flask_jwt_extended import get_jwt_identity   # ← ADD (if not already imported)
from src.services.audit_service import log_action   # ← ADD

VALID_ROLES = ("user", "staff", "admin")


def _find_user(user_id):
    """Fetch user by ID or return None (uses modern SQLAlchemy 2.0 API)."""
    return db.session.get(User, int(user_id))


def get_profile(user_id):
    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)
    return success_response(data={'user': user.to_dict()})


def update_profile(user_id, data):
    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)

    if 'name' in data:
        if not validate_name(data['name']):
            return error_response('invalid_name', "Name must be 2-50 characters with letters and single spaces", 400)
        user.name = data['name'].strip()

    if 'email' in data:
        if not validate_email(data['email']):
            return error_response('invalid_email', "Invalid email format", 400)
        if User.query.filter(User.email == data['email'], User.id != user.id).first():
            return error_response('email_exists', "Email already in use", 400)
        user.email = data['email']

    db.session.commit()
    return success_response(message='Profile updated successfully', data={'user': user.to_dict()})


def change_password(user_id, old_password, new_password):
    if not new_password or not validate_password(new_password):
        return error_response('invalid_password', "Password does not meet requirements", 400)

    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)

    if not old_password or not user.check_password(old_password):
        return error_response('invalid_old_password', "Invalid old password", 401)

    user.set_password(new_password)
    db.session.commit()
    return success_response(message='Password updated successfully', data={'user': user.to_dict()})


def get_users(page=1, per_page=20):
    users = User.query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response(data={
        'users': [user.to_dict() for user in users.items],
        'pagination': {
            'total': users.total,
            'pages': users.pages,
            'current_page': users.page,
            'per_page': users.per_page,
            'has_next': users.has_next,
            'has_prev': users.has_prev,
        }
    })


def update_user(user_id, data):
    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)

    if 'name' in data:
        if not validate_name(data['name']):
            return error_response('invalid_name', "Name must be 2-50 characters with letters and single spaces", 400)
        user.name = data['name'].strip()

    if 'email' in data:
        if not validate_email(data['email']):
            return error_response('invalid_email', "Invalid email format", 400)
        if User.query.filter(User.email == data['email'], User.id != user.id).first():
            return error_response('email_exists', "Email already in use", 400)
        user.email = data['email']

    if 'role' in data:
        if data['role'] not in VALID_ROLES:
            return error_response('invalid_role', "Invalid role provided", 400)
        user.role = data['role']

    if 'is_verified' in data:
        user.is_verified = bool(data['is_verified'])

    db.session.commit()
    return success_response(message=f'User {user_id} updated successfully', data={'user': user.to_dict()})


def update_user_role(user_id, new_role):
    if new_role not in VALID_ROLES:
        return error_response('invalid_role', "Invalid role provided", 400)
    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)

    old_role = user.role
    user.role = new_role
    db.session.commit()

    # ✅ AUDIT: role changed
    log_action(
        user_id=get_jwt_identity(),
        action="user_role_changed",
        details={
            "target_user_id": int(user_id),
            "old_role": old_role,
            "new_role": new_role,
        },
    )

    return success_response(message=f'User {user_id} role updated to {new_role}', data={'user': user.to_dict()})


def deactivate_user(user_id):
    user = _find_user(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)

    user.is_active = not user.is_active
    db.session.commit()

    status = "deactivated" if not user.is_active else "activated"

    # ✅ AUDIT: user activated/deactivated
    log_action(
        user_id=get_jwt_identity(),
        action=f"user_{status}",
        details={
            "target_user_id": int(user_id),
            "is_active": user.is_active,
        },
    )

    return success_response(message=f'User {user_id} {status} successfully', data={'user': user.to_dict()})