# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\routes\borrower_routes.py
from flask import Blueprint
from flask_jwt_extended import jwt_required

from src.controllers.borrower_controller import (
    list_borrowers,
    preview_number,
    create_borrower,
    get_borrower,
    update_borrower,
    set_restriction,
    set_active,
    delete_borrower,
    add_note,
    delete_note,
)

borrower_bp = Blueprint("borrower", __name__, url_prefix="/api/borrowers")


@borrower_bp.route("", methods=["GET"], strict_slashes=False)
@jwt_required()
def list_borrowers_route():
    return list_borrowers()


@borrower_bp.route("/number-preview", methods=["GET"], strict_slashes=False)
@jwt_required()
def preview_number_route():
    return preview_number()


@borrower_bp.route("", methods=["POST"], strict_slashes=False)
@jwt_required()
def create_borrower_route():
    return create_borrower()


@borrower_bp.route("/<int:borrower_id>", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_borrower_route(borrower_id):
    return get_borrower(borrower_id)


@borrower_bp.route("/<int:borrower_id>", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_borrower_route(borrower_id):
    return update_borrower(borrower_id)


@borrower_bp.route("/<int:borrower_id>/restrict", methods=["POST"], strict_slashes=False)
@jwt_required()
def restrict_borrower_route(borrower_id):
    return set_restriction(borrower_id)


@borrower_bp.route("/<int:borrower_id>/activate", methods=["POST"], strict_slashes=False)
@jwt_required()
def activate_borrower_route(borrower_id):
    return set_active(borrower_id)


@borrower_bp.route("/<int:borrower_id>", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_borrower_route(borrower_id):
    return delete_borrower(borrower_id)


@borrower_bp.route("/<int:borrower_id>/notes", methods=["POST"], strict_slashes=False)
@jwt_required()
def add_note_route(borrower_id):
    return add_note(borrower_id)


@borrower_bp.route("/<int:borrower_id>/notes/<int:note_id>", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_note_route(borrower_id, note_id):
    return delete_note(borrower_id, note_id)