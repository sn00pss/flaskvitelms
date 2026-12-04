from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.controllers.user_controller import (
    get_profile, update_profile, change_password, get_users,
    update_user, update_user_role, deactivate_user
)

user_bp = Blueprint('user', __name__, url_prefix='/api/users')

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile_route():
    user_id = get_jwt_identity()
    return get_profile(user_id)

@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile_route():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    return update_profile(user_id, data)

@user_bp.route('/password', methods=['PUT'])
@jwt_required()
def change_password_route():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    old_password = data.get('old_password')
    new_password = data.get('new_password')
    return change_password(user_id, old_password, new_password)

@user_bp.route('/', methods=['GET'])
@jwt_required()
def get_users_route():
    page = request.args.get('page', default=1, type=int)
    per_page = request.args.get('per_page', default=20, type=int)
    return get_users(page, per_page)

@user_bp.route('/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user_route(user_id):
    data = request.get_json() or {}
    return update_user(user_id, data)

@user_bp.route('/<int:user_id>/role', methods=['PUT'])
@jwt_required()
def update_user_role_route(user_id):
    data = request.get_json() or {}
    new_role = data.get('role')
    return update_user_role(user_id, new_role)

@user_bp.route('/<int:user_id>/status', methods=['PUT'])
@jwt_required()
def deactivate_user_route(user_id):
    return deactivate_user(user_id)