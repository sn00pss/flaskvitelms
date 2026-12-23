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
    list_field_definitions,
    create_field_definition,
    update_field_definition,
    delete_field_definition,
    set_borrower_fields,
    upload_photo,
    delete_photo,
    get_photo,
    upload_document,
    list_documents,
    download_document,
    delete_document,
    export_borrowers_csv,
    export_borrowers_xlsx,
    get_borrower_timeline,
    link_user,
    unlink_user,
    auto_link_user_by_email,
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


# ---- Custom field definitions ----

@borrower_bp.route("/fields", methods=["GET"], strict_slashes=False)
@jwt_required()
def list_fields_route():
    return list_field_definitions()


@borrower_bp.route("/fields", methods=["POST"], strict_slashes=False)
@jwt_required()
def create_field_route():
    return create_field_definition()


@borrower_bp.route("/fields/<int:field_id>", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_field_route(field_id):
    return update_field_definition(field_id)


@borrower_bp.route("/fields/<int:field_id>", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_field_route(field_id):
    return delete_field_definition(field_id)


@borrower_bp.route("/<int:borrower_id>/fields", methods=["PUT"], strict_slashes=False)
@jwt_required()
def set_borrower_fields_route(borrower_id):
    return set_borrower_fields(borrower_id)


# ---- Photo ----

@borrower_bp.route("/<int:borrower_id>/photo", methods=["POST"], strict_slashes=False)
@jwt_required()
def upload_photo_route(borrower_id):
    return upload_photo(borrower_id)


@borrower_bp.route("/<int:borrower_id>/photo", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_photo_route(borrower_id):
    return get_photo(borrower_id)


@borrower_bp.route("/<int:borrower_id>/photo", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_photo_route(borrower_id):
    return delete_photo(borrower_id)


# ---- Documents ----

@borrower_bp.route("/<int:borrower_id>/files", methods=["GET"], strict_slashes=False)
@jwt_required()
def list_documents_route(borrower_id):
    return list_documents(borrower_id)


@borrower_bp.route("/<int:borrower_id>/files", methods=["POST"], strict_slashes=False)
@jwt_required()
def upload_document_route(borrower_id):
    return upload_document(borrower_id)


@borrower_bp.route("/<int:borrower_id>/files/<int:file_id>/download", methods=["GET"], strict_slashes=False)
@jwt_required()
def download_document_route(borrower_id, file_id):
    return download_document(borrower_id, file_id)


@borrower_bp.route("/<int:borrower_id>/files/<int:file_id>", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_document_route(borrower_id, file_id):
    return delete_document(borrower_id, file_id)


# ---- Exports ----

@borrower_bp.route("/export.csv", methods=["GET"], strict_slashes=False)
@jwt_required()
def export_borrowers_csv_route():
    return export_borrowers_csv()


@borrower_bp.route("/export.xlsx", methods=["GET"], strict_slashes=False)
@jwt_required()
def export_borrowers_xlsx_route():
    return export_borrowers_xlsx()


# ---- Timeline ----

@borrower_bp.route("/<int:borrower_id>/timeline", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_borrower_timeline_route(borrower_id):
    return get_borrower_timeline(borrower_id)


# ---- Borrower ↔ User linking ----

@borrower_bp.route("/<int:borrower_id>/link-user", methods=["PUT"], strict_slashes=False)
@jwt_required()
def link_user_route(borrower_id):
    return link_user(borrower_id)


@borrower_bp.route("/<int:borrower_id>/unlink-user", methods=["PUT"], strict_slashes=False)
@jwt_required()
def unlink_user_route(borrower_id):
    return unlink_user(borrower_id)


@borrower_bp.route("/<int:borrower_id>/auto-link-by-email", methods=["PUT"], strict_slashes=False)
@jwt_required()
def auto_link_user_route(borrower_id):
    return auto_link_user_by_email(borrower_id)