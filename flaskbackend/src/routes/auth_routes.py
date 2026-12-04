from flask import Blueprint
from src.controllers.auth_controller import (
    login, register, verify_email, refresh_token, request_password_reset,
    reset_password, resend_verification, get_user_info, logout
)

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/login', methods=['POST'])
def login_route():
    return login()

@auth_bp.route('/register', methods=['POST'])
def register_route():
    return register()

@auth_bp.route('/verify/<token>', methods=['GET'])
def verify_email_route(token):
    return verify_email(token)

@auth_bp.route('/refresh', methods=['POST'])
def refresh_token_route():
    return refresh_token()

@auth_bp.route('/request-password-reset', methods=['POST'])
def request_password_reset_route():
    return request_password_reset()

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password_route():
    return reset_password()

@auth_bp.route('/resend-verification', methods=['POST'])
def resend_verification_route():
    return resend_verification()

@auth_bp.route('/me', methods=['GET'])
def get_user_info_route():
    return get_user_info()

@auth_bp.route('/logout', methods=['POST'])
def logout_route():
    return logout()