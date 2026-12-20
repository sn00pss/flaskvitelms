# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\borrower_controller.py
from flask import request
from flask_jwt_extended import get_jwt, get_jwt_identity
from datetime import datetime

from src.extensions import db
from src.models.borrower import Borrower
from src.models.borrower_note import BorrowerNote
from src.utils.response import success_response, error_response
from src.services.audit_service import log_action
from src.services import borrower_service

ALLOWED_EDIT_ROLES = {"admin", "staff"}


def _claims():
    return get_jwt() or {}


def _is_admin():
    return _claims().get("role") == "admin"


def _can_edit():
    return _claims().get("role") in ALLOWED_EDIT_ROLES


def _parse_date(value):
    if not value:
        return None
    if isinstance(value, str):
        try:
            return datetime.strptime(value[:10], "%Y-%m-%d").date()
        except ValueError:
            raise ValueError("Invalid date format — expected YYYY-MM-DD")
    return value


def list_borrowers():
    """GET /api/borrowers?q=&page=&per_page="""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    q = request.args.get("q", "")
    try:
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 20))
    except ValueError:
        return error_response("invalid_input", "page and per_page must be integers", 400)

    pagination = borrower_service.search_borrowers(q, page=page, per_page=per_page)

    items = []
    for b in pagination.items:
        d = b.to_dict()
        last_loan = borrower_service.get_last_loan_for_borrower(b.id)
        d["last_loan_status"] = last_loan.status.value if last_loan and last_loan.status else None
        d["last_loan_id"] = last_loan.id if last_loan else None
        items.append(d)

    return success_response({
        "borrowers": items,
        "pagination": {
            "total": pagination.total,
            "pages": pagination.pages,
            "current_page": pagination.page,
            "per_page": pagination.per_page,
        },
    })


def preview_number():
    """GET /api/borrowers/number-preview"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)
    return success_response({"next_number": borrower_service.preview_next_borrower_number()})


def create_borrower():
    """POST /api/borrowers"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    data = request.get_json() or {}

    # Minimum requirement: first/last name OR business name
    first_name = (data.get("first_name") or "").strip() or None
    last_name = (data.get("last_name") or "").strip() or None
    business_name = (data.get("business_name") or "").strip() or None

    if not (first_name or last_name or business_name):
        return error_response(
            "invalid_input",
            "At least first name, last name, or business name is required",
            400,
        )

    try:
        dob = _parse_date(data.get("date_of_birth"))
    except ValueError as e:
        return error_response("invalid_input", str(e), 400)

    try:
        borrower = Borrower(
            borrower_number=borrower_service.generate_borrower_number(),
            first_name=first_name,
            last_name=last_name,
            business_name=business_name,
            date_of_birth=dob,
            email=(data.get("email") or "").strip() or None,
            mobile=(data.get("mobile") or "").strip() or None,
            gender=(data.get("gender") or "").strip() or None,
            title=(data.get("title") or "").strip() or None,
            description=data.get("description") or None,
            address=data.get("address") or None,
            created_by=int(get_jwt_identity()) if get_jwt_identity() else None,
        )
        borrower.validate()
        db.session.add(borrower)
        db.session.commit()
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"Failed to create borrower: {e}", 500)

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_created",
        details={
            "borrower_id": borrower.id,
            "borrower_number": borrower.borrower_number,
            "display_name": borrower.display_name,
        },
    )

    return success_response(
        data={"borrower": borrower.to_dict()},
        message="Borrower created successfully",
        status=201,
    )


def get_borrower(borrower_id):
    """GET /api/borrowers/<id>"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = borrower.to_dict(include_loans=True)
    notes = borrower.notes.order_by(BorrowerNote.created_at.desc()).all()
    data["notes"] = [n.to_dict() for n in notes]

    return success_response({"borrower": data})


def update_borrower(borrower_id):
    """PUT /api/borrowers/<id>"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}

    if "first_name" in data:
        borrower.first_name = (data["first_name"] or "").strip() or None
    if "last_name" in data:
        borrower.last_name = (data["last_name"] or "").strip() or None
    if "business_name" in data:
        borrower.business_name = (data["business_name"] or "").strip() or None
    if "date_of_birth" in data:
        try:
            borrower.date_of_birth = _parse_date(data["date_of_birth"])
        except ValueError as e:
            return error_response("invalid_input", str(e), 400)
    if "email" in data:
        borrower.email = (data["email"] or "").strip() or None
    if "mobile" in data:
        borrower.mobile = (data["mobile"] or "").strip() or None
    if "gender" in data:
        borrower.gender = (data["gender"] or "").strip() or None
    if "title" in data:
        borrower.title = (data["title"] or "").strip() or None
    if "description" in data:
        borrower.description = data["description"] or None
    if "address" in data:
        borrower.address = data["address"] or None

    try:
        borrower.validate()
        db.session.commit()
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"Failed to update borrower: {e}", 500)

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_updated",
        details={"borrower_id": borrower.id, "borrower_number": borrower.borrower_number},
    )

    return success_response(
        data={"borrower": borrower.to_dict()},
        message="Borrower updated successfully",
    )


def set_restriction(borrower_id):
    """POST /api/borrowers/<id>/restrict  body: {restricted: bool, reason: str?}"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    restricted = bool(data.get("restricted"))
    reason = data.get("reason")

    borrower.is_restricted = restricted
    borrower.restriction_reason = (reason or "").strip() or None if restricted else None
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_restricted" if restricted else "borrower_unrestricted",
        details={"borrower_id": borrower.id, "reason": borrower.restriction_reason},
    )

    return success_response(
        data={"borrower": borrower.to_dict()},
        message="Borrower restriction updated",
    )


def set_active(borrower_id):
    """POST /api/borrowers/<id>/activate  body: {active: bool}"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    borrower.is_active = bool(data.get("active", True))
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_activated" if borrower.is_active else "borrower_deactivated",
        details={"borrower_id": borrower.id},
    )

    return success_response(
        data={"borrower": borrower.to_dict()},
        message="Borrower status updated",
    )


def delete_borrower(borrower_id):
    """Soft-delete — sets is_active=False. Never hard-deletes (preserves loan history)."""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    borrower.is_active = False
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_deleted",
        details={"borrower_id": borrower.id, "borrower_number": borrower.borrower_number},
    )

    return success_response({"borrower": borrower.to_dict()}, "Borrower deactivated")


def add_note(borrower_id):
    """POST /api/borrowers/<id>/notes  body: {text}"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    text = (data.get("text") or "").strip()
    if not text:
        return error_response("invalid_input", "Note text is required", 400)

    note = BorrowerNote(
        borrower_id=borrower.id,
        author_id=int(get_jwt_identity()),
        text=text,
    )
    db.session.add(note)
    db.session.commit()

    return success_response({"note": note.to_dict()}, "Note added", status=201)


def delete_note(borrower_id, note_id):
    """DELETE /api/borrowers/<id>/notes/<note_id>"""
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    note = BorrowerNote.query.filter_by(id=note_id, borrower_id=borrower_id).first()
    if not note:
        return error_response("not_found", "Note not found", 404)

    db.session.delete(note)
    db.session.commit()
    return success_response({}, "Note deleted")