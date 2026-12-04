from flask import request
from flask_jwt_extended import (
    create_access_token, create_refresh_token, jwt_required, get_jwt_identity, get_jwt
)
from src.models.user import User
from src.models.token_blacklist import TokenBlacklist
from src.extensions import db
from src.services.email_service import send_verification_email, send_password_reset_email
from src.utils.response import success_response, error_response
from datetime import datetime

def login():
    data = request.get_json()
    if not data or not all(k in data for k in ['email', 'password']):
        return error_response('invalid_input', "Email and password are required", 400)
    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return error_response('invalid_credentials', "Invalid email or password", 401)
    if not user.is_active:
        return error_response('account_disabled', "Account is disabled", 403)
    # If you want to require email verification, uncomment below:
    # if not user.is_verified:
    #     return error_response('email_not_verified', "Please verify your email before logging in.", 403)
    access_token = create_access_token(identity=user.id, additional_claims={'role': user.role})
    refresh_token = create_refresh_token(identity=user.id)
    user.last_login = datetime.utcnow()
    db.session.commit()
    return success_response(
        data={
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': user.to_dict()
        },
        message="Login successful"
    )

def register():
    data = request.get_json()
    required = ['email', 'password', 'name']
    if not data or not all(k in data for k in required):
        return error_response('invalid_input', "Email, password, and name are required", 400)
    if User.query.filter_by(email=data['email']).first():
        return error_response('email_exists', "Email already exists", 400)
    # Accept all roles from your enums (edit as needed)
    allowed_roles = ['user', 'admin', 'staff', 'borrower', 'lender']
    role = data.get('role', 'user')
    if role not in allowed_roles:
        return error_response('invalid_role', f"Role must be one of: {', '.join(allowed_roles)}", 400)
    user = User(email=data['email'], name=data['name'], role=role, is_active=True)
    user.set_password(data['password'])
    user.generate_verification_token()
    db.session.add(user)
    db.session.commit()
    send_verification_email(user)
    return success_response(data={'user': user.to_dict()}, message="Registration successful. Please verify your email.")

def verify_email(token):
    user = User.verify_email_token(token)
    if not user:
        return error_response('invalid_token', "Invalid or expired verification token", 400)
    if user.is_verified:
        return success_response(message="Email already verified")
    user.is_verified = True
    user.clear_verification_token()
    db.session.commit()
    return success_response(message="Email verified successfully")

@jwt_required(refresh=True)
def refresh_token():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user or not user.is_active:
        return error_response('invalid_user', "User not found or inactive", 401)
    access_token = create_access_token(identity=str(user.id), additional_claims={'role': user.role})
    return success_response(data={'access_token': access_token}, message="Token refreshed successfully")

def request_password_reset():
    data = request.get_json()
    if not data or 'email' not in data:
        return error_response('invalid_input', "Email is required", 400)
    user = User.query.filter_by(email=data['email']).first()
    if user:
        user.generate_reset_token()
        db.session.commit()
        send_password_reset_email(user)
    # Always respond the same for security
    return success_response(message="If the email exists, a reset link has been sent")

def reset_password():
    data = request.get_json()
    if not data or not all(k in data for k in ['token', 'password']):
        return error_response('invalid_input', "Reset token and new password are required", 400)
    user = User.verify_reset_token(data['token'])
    if not user:
        return error_response('invalid_token', "Invalid or expired reset token", 400)
    user.set_password(data['password'])
    user.clear_reset_token()
    db.session.commit()
    return success_response(message="Password reset successful")

def resend_verification():
    data = request.get_json()
    if not data or 'email' not in data:
        return error_response('invalid_input', "Email is required", 400)
    user = User.query.filter_by(email=data['email']).first()
    if not user:
        return success_response(message="If the email exists, a verification link has been sent")
    if user.is_verified:
        return error_response('already_verified', "Email is already verified", 400)
    user.generate_verification_token()
    db.session.commit()
    send_verification_email(user)
    return success_response(message="If the email exists, a verification link has been sent")

@jwt_required()
def get_user_info():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return error_response('user_not_found', "User not found", 404)
    return success_response(data={'user': user.to_dict()}, message="User info retrieved")

@jwt_required()
def logout():
    # Blacklist this token so it can't be used again
    jti = get_jwt()["jti"]
    user_id = get_jwt_identity()
    # Get expires_at from JWT claims if you stored it, otherwise set a future date
    expires_at = datetime.utcnow()  # Replace with JWT exp if you have it in claims
    blacklisted = TokenBlacklist(jti=jti, token_type="access", user_id=user_id, expires_at=expires_at, is_revoked=True)
    db.session.add(blacklisted)
    db.session.commit()
    return success_response(message="Logout successful")