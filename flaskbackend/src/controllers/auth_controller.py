# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\auth_controller.py
from flask import request
from flask_jwt_extended import (
    create_access_token, create_refresh_token, jwt_required,
    get_jwt_identity, get_jwt, decode_token,
)
from datetime import datetime, timezone
from flask_jwt_extended.exceptions import JWTExtendedException

from src.models.user import User
from src.extensions import db
from src.services.email_service import send_verification_email, send_password_reset_email
from src.services.auth_service import blacklist_token
from src.services.audit_service import log_action
from src.utils.response import success_response, error_response
from src.utils.validators import validate_password, validate_email


def _claims_for(user):
    """Standard JWT claims so admin checks work downstream."""
    return {"role": user.role, "email": user.email}


def login():
    data = request.get_json() or {}
    if not all(k in data for k in ("email", "password")):
        return error_response("invalid_input", "Email and password are required", 400)

    user = User.query.filter_by(email=data["email"]).first()
    if not user or not user.check_password(data["password"]):
        return error_response("invalid_credentials", "Invalid email or password", 401)

    if not user.is_active:
        return error_response("account_disabled", "Account is disabled", 403)

    claims = _claims_for(user)
    access_token = create_access_token(identity=str(user.id), additional_claims=claims)
    refresh_token_value = create_refresh_token(identity=str(user.id), additional_claims=claims)

    user.last_login = datetime.now(timezone.utc)
    db.session.commit()

    return success_response(
        data={
            "access_token": access_token,
            "refresh_token": refresh_token_value,
            "user": user.to_dict(),
        },
        message="Login successful",
    )


def register():
    data = request.get_json() or {}
    required = ["email", "password", "name"]
    if not all(k in data for k in required):
        return error_response("invalid_input", f"Required fields: {', '.join(required)}", 400)

    if not validate_email(data["email"]):
        return error_response("invalid_email", "Invalid email format", 400)

    if not validate_password(data["password"]):
        return error_response("invalid_password", "Password does not meet requirements", 400)

    if User.query.filter_by(email=data["email"]).first():
        return error_response("email_exists", "Email already exists", 400)

    # SECURITY: never accept role from client
    user = User(
        email=data["email"],
        name=data["name"].strip(),
        role="user",
        is_active=True,
    )
    user.set_password(data["password"])
    user.generate_verification_token()

    try:
        db.session.add(user)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return error_response("server_error", "Registration failed", 500)

    log_action(
        user_id=user.id,
        action="user_registered",
        details={"email": user.email, "role": user.role},
    )

    # Don't let mail failure break registration
    try:
        send_verification_email(user)
    except Exception:
        log_action(
            user_id=user.id,
            action="verification_email_failed",
            details={"email": user.email},
        )

    return success_response(
        data={"user": user.to_dict()},
        message="Registration successful. Please verify your email.",
    )


def verify_email(token):
    user = User.verify_email_token(token)
    if not user:
        return error_response("invalid_token", "Invalid or expired verification token", 400)
    if user.is_verified:
        return success_response(message="Email already verified")

    user.is_verified = True
    user.clear_verification_token()
    db.session.commit()
    return success_response(message="Email verified successfully")


def refresh_token():
    """
    Accept the refresh token either as:
      - JSON body: { "refresh_token": "..." }
      - Authorization: Bearer <refresh_token>
    Creates a new access token (and rotates refresh token if desired).
    """
    token_str = None

    # 1) JSON body
    body = request.get_json(silent=True) or {}
    token_str = body.get("refresh_token")

    # 2) Authorization header fallback
    if not token_str:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token_str = auth_header.split(" ", 1)[1].strip()

    if not token_str:
        return error_response("invalid_input", "Refresh token required", 400)

    try:
        decoded = decode_token(token_str)
    except JWTExtendedException as exc:
        return error_response("invalid_token", str(exc), 401)
    except Exception:
        return error_response("invalid_token", "Invalid or expired refresh token", 401)

    # Ensure it's actually a refresh token
    if decoded.get("type") != "refresh":
        return error_response("invalid_token", "Provided token is not a refresh token", 401)

    user_id = decoded.get("sub")
    try:
        user = db.session.get(User, int(user_id))
    except (TypeError, ValueError):
        return error_response("invalid_user", "User not found or inactive", 401)

    if not user or not user.is_active:
        return error_response("invalid_user", "User not found or inactive", 401)

    claims = _claims_for(user)
    new_access = create_access_token(identity=str(user.id), additional_claims=claims)
    new_refresh = create_refresh_token(identity=str(user.id), additional_claims=claims)

    return success_response(
        data={
            "access_token": new_access,
            "refresh_token": new_refresh,
        },
        message="Token refreshed successfully",
    )


def request_password_reset():
    data = request.get_json() or {}
    if "email" not in data:
        return error_response("invalid_input", "Email is required", 400)

    user = User.query.filter_by(email=data["email"]).first()
    if user:
        user.generate_reset_token()
        db.session.commit()
        try:
            send_password_reset_email(user)
        except Exception:
            pass

    return success_response(message="If the email exists, a reset link has been sent")


def reset_password():
    data = request.get_json() or {}
    if not all(k in data for k in ("token", "password")):
        return error_response("invalid_input", "Reset token and new password are required", 400)

    if not validate_password(data["password"]):
        return error_response("invalid_password", "Password does not meet requirements", 400)

    user = User.verify_reset_token(data["token"])
    if not user:
        return error_response("invalid_token", "Invalid or expired reset token", 400)

    user.set_password(data["password"])
    user.clear_reset_token()
    db.session.commit()
    return success_response(message="Password reset successful")


def resend_verification():
    data = request.get_json() or {}
    if "email" not in data:
        return error_response("invalid_input", "Email is required", 400)

    user = User.query.filter_by(email=data["email"]).first()
    if not user:
        return success_response(message="If the email exists, a verification link has been sent")
    if user.is_verified:
        return error_response("already_verified", "Email is already verified", 400)

    user.generate_verification_token()
    db.session.commit()
    try:
        send_verification_email(user)
    except Exception:
        pass
    return success_response(message="If the email exists, a verification link has been sent")


@jwt_required()
def get_user_info():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user:
        return error_response("user_not_found", "User not found", 404)
    return success_response(data={"user": user.to_dict()}, message="User info retrieved")


@jwt_required()
def logout():
    claims = get_jwt()
    jti = claims["jti"]
    exp_timestamp = claims["exp"]
    expires_at = datetime.fromtimestamp(exp_timestamp, tz=timezone.utc)
    user_id = get_jwt_identity()
    return blacklist_token(jti, "access", user_id, expires_at)