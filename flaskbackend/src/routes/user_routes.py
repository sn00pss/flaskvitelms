# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\routes\user_routes.py
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from src.controllers.user_controller import (
    get_profile, update_profile, change_password, get_users,
    update_user, update_user_role, deactivate_user
)
from src.utils.response import error_response

user_bp = Blueprint("user", __name__, url_prefix="/api/users")


def _admin_only():
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return error_response("forbidden", "Admin access required", 403)
    return None


# ---- Self-service ----

@user_bp.route("/profile", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_profile_route():
    return get_profile(get_jwt_identity())


@user_bp.route("/profile", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_profile_route():
    return update_profile(get_jwt_identity(), request.get_json() or {})


@user_bp.route("/password", methods=["PUT"], strict_slashes=False)
@jwt_required()
def change_password_route():
    data = request.get_json() or {}
    return change_password(
        get_jwt_identity(),
        data.get("old_password"),
        data.get("new_password"),
    )


# ---- Admin-only ----

@user_bp.route("/", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_users_route():
    err = _admin_only()
    if err:
        return err
    page = request.args.get("page", default=1, type=int)
    per_page = request.args.get("per_page", default=20, type=int)
    return get_users(page, per_page)


@user_bp.route("/<int:user_id>", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_user_route(user_id):
    err = _admin_only()
    if err:
        return err
    return update_user(user_id, request.get_json() or {})


@user_bp.route("/<int:user_id>/role", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_user_role_route(user_id):
    err = _admin_only()
    if err:
        return err
    data = request.get_json() or {}
    return update_user_role(user_id, data.get("role"))


@user_bp.route("/<int:user_id>/status", methods=["PUT"], strict_slashes=False)
@jwt_required()
def deactivate_user_route(user_id):
    err = _admin_only()
    if err:
        return err
    return deactivate_user(user_id)