# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\routes\auth_routes.py
from flask import Blueprint, request, jsonify
from src.controllers.auth_controller import (
    login, register, verify_email, refresh_token, request_password_reset,
    reset_password, resend_verification, get_user_info, logout
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/login", methods=["POST"], strict_slashes=False)
def login_route():
    return login()


@auth_bp.route("/register", methods=["POST"], strict_slashes=False)
def register_route():
    return register()


@auth_bp.route("/verify/<token>", methods=["GET"], strict_slashes=False)
def verify_email_route(token):
    token = (token or "").strip()
    if not token:
        return jsonify({"status": "error", "message": "Missing verification token."}), 400
    return verify_email(token)


@auth_bp.route("/refresh", methods=["POST"], strict_slashes=False)
def refresh_token_route():
    return refresh_token()


@auth_bp.route("/request-password-reset", methods=["POST"], strict_slashes=False)
def request_password_reset_route():
    return request_password_reset()


@auth_bp.route("/reset-password", methods=["POST"], strict_slashes=False)
def reset_password_route():
    return reset_password()


@auth_bp.route("/resend-verification", methods=["POST"], strict_slashes=False)
def resend_verification_route():
    return resend_verification()


@auth_bp.route("/me", methods=["GET"], strict_slashes=False)
def get_user_info_route():
    # get_user_info already has @jwt_required()
    return get_user_info()


@auth_bp.route("/logout", methods=["POST"], strict_slashes=False)
def logout_route():
    # logout already has @jwt_required()
    return logout()