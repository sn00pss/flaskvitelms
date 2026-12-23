# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\borrower_controller.py
import csv
import io

from flask import request, send_file, Response
from flask_jwt_extended import get_jwt, get_jwt_identity
from datetime import datetime
import os
import json

from src.extensions import db
from src.enums import LoanStatus
from src.models.borrower import Borrower
from src.models.borrower_note import BorrowerNote
from src.models.borrower_file import BorrowerFile
from src.models.borrower_field import BorrowerFieldDefinition, BorrowerFieldValue
from src.models.user import User
from src.utils.response import success_response, error_response
from src.services.audit_service import log_action
from src.services import borrower_service
from src.services import borrower_field_service
from src.services import borrower_file_service
from src.services.borrower_service import search_borrowers_advanced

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
    """GET /api/borrowers with advanced filters."""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    q = request.args.get("q", "").strip()
    last_loan_status = request.args.get("last_loan_status")
    restricted = request.args.get("restricted")
    active = request.args.get("active")
    created_from = request.args.get("created_from")
    created_to = request.args.get("created_to")
    has_loans = request.args.get("has_loans")

    try:
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 20))
    except ValueError:
        return error_response("invalid_input", "page and per_page must be integers", 400)

    custom_filters = {}
    for arg_key in request.args:
        if arg_key.startswith("custom_"):
            custom_filters[arg_key[len("custom_"):]] = request.args.get(arg_key)

    pagination = borrower_service.search_borrowers_advanced(
        q=q, page=page, per_page=per_page,
        last_loan_status=last_loan_status, restricted=restricted, active=active,
        created_from=created_from, created_to=created_to, has_loans=has_loans,
        custom_filters=custom_filters,
    )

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
            "total": pagination.total, "pages": pagination.pages,
            "current_page": pagination.page, "per_page": pagination.per_page,
        },
    })


def preview_number():
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)
    return success_response({"next_number": borrower_service.preview_next_borrower_number()})


def create_borrower():
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    data = request.get_json() or {}
    first_name = (data.get("first_name") or "").strip() or None
    last_name = (data.get("last_name") or "").strip() or None
    business_name = (data.get("business_name") or "").strip() or None

    if not (first_name or last_name or business_name):
        return error_response("invalid_input", "At least first name, last name, or business name is required", 400)

    try:
        dob = _parse_date(data.get("date_of_birth"))
    except ValueError as e:
        return error_response("invalid_input", str(e), 400)

    try:
        borrower = Borrower(
            borrower_number=borrower_service.generate_borrower_number(),
            first_name=first_name, last_name=last_name, business_name=business_name,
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

    custom_fields = data.get("custom_fields")
    if custom_fields and isinstance(custom_fields, dict):
        try:
            borrower_field_service.set_borrower_field_values(borrower.id, custom_fields)
        except Exception:
            pass

    log_action(
        user_id=get_jwt_identity(), action="borrower_created",
        details={"borrower_id": borrower.id, "borrower_number": borrower.borrower_number,
                 "display_name": borrower.display_name},
    )

    return success_response({"borrower": borrower.to_dict()}, "Borrower created successfully", status=201)


def get_borrower(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = borrower.to_dict(include_loans=True)
    notes = borrower.notes.order_by(BorrowerNote.created_at.desc()).all()
    data["notes"] = [n.to_dict() for n in notes]

    # Include document list (photo is already surfaced via photo_url)
    docs = borrower_file_service.list_documents(borrower_id)
    data["files"] = [f.to_dict() for f in docs]

    return success_response({"borrower": data})


def update_borrower(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}

    if "first_name" in data: borrower.first_name = (data["first_name"] or "").strip() or None
    if "last_name" in data: borrower.last_name = (data["last_name"] or "").strip() or None
    if "business_name" in data: borrower.business_name = (data["business_name"] or "").strip() or None
    if "date_of_birth" in data:
        try:
            borrower.date_of_birth = _parse_date(data["date_of_birth"])
        except ValueError as e:
            return error_response("invalid_input", str(e), 400)
    if "email" in data: borrower.email = (data["email"] or "").strip() or None
    if "mobile" in data: borrower.mobile = (data["mobile"] or "").strip() or None
    if "gender" in data: borrower.gender = (data["gender"] or "").strip() or None
    if "title" in data: borrower.title = (data["title"] or "").strip() or None
    if "description" in data: borrower.description = data["description"] or None
    if "address" in data: borrower.address = data["address"] or None

    try:
        borrower.validate()
        db.session.commit()
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"Failed to update borrower: {e}", 500)

    custom_fields = data.get("custom_fields")
    if custom_fields and isinstance(custom_fields, dict):
        try:
            borrower_field_service.set_borrower_field_values(borrower.id, custom_fields)
        except Exception:
            pass

    log_action(
        user_id=get_jwt_identity(), action="borrower_updated",
        details={"borrower_id": borrower.id, "borrower_number": borrower.borrower_number},
    )

    return success_response({"borrower": borrower.to_dict()}, "Borrower updated successfully")


def set_restriction(borrower_id):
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

    return success_response({"borrower": borrower.to_dict()}, "Borrower restriction updated")


def set_active(borrower_id):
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

    return success_response({"borrower": borrower.to_dict()}, "Borrower status updated")


def delete_borrower(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    borrower.is_active = False
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(), action="borrower_deleted",
        details={"borrower_id": borrower.id, "borrower_number": borrower.borrower_number},
    )

    return success_response({"borrower": borrower.to_dict()}, "Borrower deactivated")


def add_note(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    text = (data.get("text") or "").strip()
    if not text:
        return error_response("invalid_input", "Note text is required", 400)

    note = BorrowerNote(borrower_id=borrower.id, author_id=int(get_jwt_identity()), text=text)
    db.session.add(note)
    db.session.commit()

    return success_response({"note": note.to_dict()}, "Note added", status=201)


def delete_note(borrower_id, note_id):
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    note = BorrowerNote.query.filter_by(id=note_id, borrower_id=borrower_id).first()
    if not note:
        return error_response("not_found", "Note not found", 404)

    db.session.delete(note)
    db.session.commit()
    return success_response({}, "Note deleted")


# ============================================================
# CUSTOM FIELDS — definitions CRUD + value setting
# ============================================================

def list_field_definitions():
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)
    defs = borrower_field_service.list_definitions(include_inactive=True)
    return success_response({"fields": [d.to_dict() for d in defs]})


def create_field_definition():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    data = request.get_json() or {}
    key = (data.get("key") or "").strip().lower()
    label = (data.get("label") or "").strip()
    field_type = (data.get("field_type") or "text").strip().lower()

    if not key:
        return error_response("invalid_input", "Key is required", 400)
    if BorrowerFieldDefinition.query.filter_by(key=key).first():
        return error_response("conflict", f"Field with key '{key}' already exists", 409)

    options = data.get("options")
    options_str = json.dumps(options) if options else None

    try:
        defn = BorrowerFieldDefinition(
            label=label, key=key, field_type=field_type,
            required=bool(data.get("required", False)),
            options=options_str,
            order=int(data.get("order", 0)),
            is_active=bool(data.get("is_active", True)),
            placeholder=data.get("placeholder") or None,
        )
        defn.validate()
        db.session.add(defn)
        db.session.commit()
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"Failed to create field: {e}", 500)

    log_action(
        user_id=get_jwt_identity(), action="borrower_field_created",
        details={"field_id": defn.id, "key": defn.key, "label": defn.label},
    )

    return success_response({"field": defn.to_dict()}, "Field created", status=201)


def update_field_definition(field_id):
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    defn = db.session.get(BorrowerFieldDefinition, field_id)
    if not defn:
        return error_response("not_found", "Field not found", 404)

    data = request.get_json() or {}
    if "label" in data: defn.label = (data["label"] or "").strip()
    if "field_type" in data: defn.field_type = (data["field_type"] or "text").strip().lower()
    if "required" in data: defn.required = bool(data["required"])
    if "options" in data: defn.options = json.dumps(data["options"]) if data["options"] else None
    if "order" in data: defn.order = int(data["order"])
    if "is_active" in data: defn.is_active = bool(data["is_active"])
    if "placeholder" in data: defn.placeholder = data["placeholder"] or None

    try:
        defn.validate()
        db.session.commit()
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)

    log_action(
        user_id=get_jwt_identity(), action="borrower_field_updated",
        details={"field_id": defn.id, "key": defn.key},
    )

    return success_response({"field": defn.to_dict()}, "Field updated")


def delete_field_definition(field_id):
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    defn = db.session.get(BorrowerFieldDefinition, field_id)
    if not defn:
        return error_response("not_found", "Field not found", 404)

    key = defn.key
    db.session.delete(defn)
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(), action="borrower_field_deleted",
        details={"field_id": field_id, "key": key},
    )

    return success_response({}, "Field deleted")


def set_borrower_fields(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    values = data.get("values") or {}
    if not isinstance(values, dict):
        return error_response("invalid_input", "values must be an object of key/value pairs", 400)

    try:
        borrower_field_service.set_borrower_field_values(borrower_id, values)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"Failed to set fields: {e}", 500)

    log_action(
        user_id=get_jwt_identity(), action="borrower_fields_updated",
        details={"borrower_id": borrower_id, "keys": list(values.keys())},
    )

    return success_response({"borrower": borrower.to_dict()}, "Custom fields updated")


# ============================================================
# FILES — photo + documents
# ============================================================

def upload_photo(borrower_id):
    """POST /api/borrowers/<id>/photo (multipart/form-data with `file` field)"""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    if "file" not in request.files:
        return error_response("invalid_input", "Missing 'file' field", 400)

    file_storage = request.files["file"]
    record, err = borrower_file_service.save_file(
        borrower_id=borrower_id,
        file_storage=file_storage,
        purpose="photo",
        uploaded_by=int(get_jwt_identity()) if get_jwt_identity() else None,
    )
    if err:
        return error_response("invalid_input", err, 400)

    log_action(
        user_id=get_jwt_identity(), action="borrower_photo_uploaded",
        details={"borrower_id": borrower_id, "file_id": record.id, "filename": record.filename},
    )

    return success_response(
        {"borrower": borrower.to_dict(), "file": record.to_dict()},
        "Photo uploaded",
        status=201,
    )


def delete_photo(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    record = borrower_file_service.get_photo(borrower_id)
    if not record:
        return error_response("not_found", "No photo to delete", 404)

    borrower_file_service.delete_file(borrower_id, record.id)

    log_action(
        user_id=get_jwt_identity(), action="borrower_photo_deleted",
        details={"borrower_id": borrower_id, "file_id": record.id},
    )

    return success_response({"borrower": borrower.to_dict()}, "Photo removed")


def get_photo(borrower_id):
    """GET /api/borrowers/<id>/photo — serve the image inline"""
    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    # Allow admin/staff OR the borrower's own user (matched by email soft-link)
    if not _can_edit():
        claims = _claims()
        user_email = (claims.get("email") or "").lower()
        if not (borrower.email and borrower.email.lower() == user_email):
            return error_response("forbidden", "Not allowed", 403)

    record = borrower_file_service.get_photo(borrower_id)
    if not record:
        return error_response("not_found", "No photo", 404)

    path = borrower_file_service.get_photo_path(record)
    if not os.path.exists(path):
        return error_response("not_found", "Photo file missing", 404)

    return send_file(path, mimetype=record.mime_type, as_attachment=False)


def upload_document(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    if "file" not in request.files:
        return error_response("invalid_input", "Missing 'file' field", 400)

    file_storage = request.files["file"]
    record, err = borrower_file_service.save_file(
        borrower_id=borrower_id,
        file_storage=file_storage,
        purpose="document",
        uploaded_by=int(get_jwt_identity()) if get_jwt_identity() else None,
    )
    if err:
        return error_response("invalid_input", err, 400)

    log_action(
        user_id=get_jwt_identity(), action="borrower_file_uploaded",
        details={"borrower_id": borrower_id, "file_id": record.id, "filename": record.filename},
    )

    return success_response({"file": record.to_dict()}, "File uploaded", status=201)


def list_documents(borrower_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    files = borrower_file_service.list_documents(borrower_id)
    return success_response({"files": [f.to_dict() for f in files]})


def download_document(borrower_id, file_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    record = BorrowerFile.query.filter_by(id=file_id, borrower_id=borrower_id).first()
    if not record:
        return error_response("not_found", "File not found", 404)

    path = borrower_file_service.get_photo_path(record)
    if not os.path.exists(path):
        return error_response("not_found", "File missing on disk", 404)

    return send_file(
        path, mimetype=record.mime_type, as_attachment=True, download_name=record.filename,
    )


def delete_document(borrower_id, file_id):
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    record = BorrowerFile.query.filter_by(id=file_id, borrower_id=borrower_id).first()
    if not record:
        return error_response("not_found", "File not found", 404)

    borrower_file_service.delete_file(borrower_id, file_id)

    log_action(
        user_id=get_jwt_identity(), action="borrower_file_deleted",
        details={"borrower_id": borrower_id, "file_id": file_id, "filename": record.filename},
    )

    return success_response({}, "File deleted")


# ============================================================
# EXPORTS — CSV + XLSX
# ============================================================

def _gather_borrowers_for_export():
    """Run the same advanced search but with no pagination (all matching rows)."""
    q = request.args.get("q", "").strip()
    last_loan_status = request.args.get("last_loan_status")
    restricted = request.args.get("restricted")
    active = request.args.get("active")
    created_from = request.args.get("created_from")
    created_to = request.args.get("created_to")
    has_loans = request.args.get("has_loans")
    custom_filters = {}
    for arg_key in request.args:
        if arg_key.startswith("custom_"):
            custom_filters[arg_key[len("custom_"):]] = request.args.get(arg_key)

    pagination = borrower_service.search_borrowers_advanced(
        q=q, page=1, per_page=10000,
        last_loan_status=last_loan_status, restricted=restricted, active=active,
        created_from=created_from, created_to=created_to, has_loans=has_loans,
        custom_filters=custom_filters,
    )
    return pagination.items


def _borrower_export_row(b, field_defs):
    """Build a flat dict of exportable columns for a borrower + custom fields."""
    from src.services.borrower_field_service import get_borrower_field_values_map
    custom_values = get_borrower_field_values_map(b.id)

    last_loan = borrower_service.get_last_loan_for_borrower(b.id)

    row = {
        "Borrower #": b.borrower_number,
        "First Name": b.first_name or "",
        "Last Name": b.last_name or "",
        "Business Name": b.business_name or "",
        "Display Name": b.display_name,
        "Mobile": b.mobile or "",
        "Email": b.email or "",
        "Gender": b.gender or "",
        "Date of Birth": b.date_of_birth.isoformat() if b.date_of_birth else "",
        "Title": b.title or "",
        "Address": b.address or "",
        "Description": b.description or "",
        "Active": "Yes" if b.is_active else "No",
        "Restricted": "Yes" if b.is_restricted else "No",
        "Restriction Reason": b.restriction_reason or "",
        "Last Loan Status": last_loan.status.value if last_loan and last_loan.status else "",
        "Created At": b.created_at.isoformat() if b.created_at else "",
    }
    for fd in field_defs:
        row[fd.label] = custom_values.get(fd.key, "")
    return row


def export_borrowers_csv():
    """GET /api/borrowers/export.csv — respects current filter params."""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrowers = _gather_borrowers_for_export()
    field_defs = borrower_field_service.list_definitions(include_inactive=True)

    headers = [
        "Borrower #", "First Name", "Last Name", "Business Name", "Display Name",
        "Mobile", "Email", "Gender", "Date of Birth", "Title", "Address", "Description",
        "Active", "Restricted", "Restriction Reason", "Last Loan Status", "Created At",
    ] + [fd.label for fd in field_defs]

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(headers)

    for b in borrowers:
        row = _borrower_export_row(b, field_defs)
        writer.writerow([row.get(h, "") for h in headers])

    filename = f"borrowers_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def export_borrowers_xlsx():
    """GET /api/borrowers/export.xlsx — formatted Excel with frozen header."""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    try:
        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment
    except ImportError:
        return error_response("server_error", "XLSX export requires openpyxl", 500)

    borrowers = _gather_borrowers_for_export()
    field_defs = borrower_field_service.list_definitions(include_inactive=True)

    headers = [
        "Borrower #", "First Name", "Last Name", "Business Name", "Display Name",
        "Mobile", "Email", "Gender", "Date of Birth", "Title", "Address", "Description",
        "Active", "Restricted", "Restriction Reason", "Last Loan Status", "Created At",
    ] + [fd.label for fd in field_defs]

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Borrowers"
    ws.append(headers)
    ws.freeze_panes = "A2"

    header_fill = PatternFill("solid", fgColor="FEE2E2")
    header_font = Font(bold=True, color="7F1D1D")
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")

    for b in borrowers:
        row = _borrower_export_row(b, field_defs)
        ws.append([row.get(h, "") for h in headers])

    # Auto-size columns
    from openpyxl.utils import get_column_letter
    for col in ws.columns:
        letter = get_column_letter(col[0].column)
        longest = max((len(str(c.value or "")) for c in col), default=0)
        ws.column_dimensions[letter].width = min(max(longest + 2, 8), 40)

    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    filename = f"borrowers_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    return Response(
        buffer.getvalue(),
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# TIMELINE — audit entries for a borrower
# ============================================================

def get_borrower_timeline(borrower_id):
    """GET /api/borrowers/<id>/timeline — returns audit entries mentioning this borrower."""
    if not _can_edit():
        return error_response("forbidden", "Admin or staff access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    from src.models.audit_log import AuditLog
    from sqlalchemy import or_

    # Match audit entries whose details JSON contains borrower_id=N
    # SQLite: details LIKE '%"borrower_id": N%' — also matches file/note entries
    needle = f'"borrower_id": {borrower_id}'
    needle_no_space = f'"borrower_id":{borrower_id}'
    entries = (
        AuditLog.query
        .filter(or_(
            AuditLog.details.ilike(f"%{needle}%"),
            AuditLog.details.ilike(f"%{needle_no_space}%"),
        ))
        .order_by(AuditLog.created_at.desc())
        .limit(100)
        .all()
    )

    return success_response({
        "borrower_id": borrower_id,
        "timeline": [e.to_dict() for e in entries],
    })


# ============================================================
# BORROWER ↔ USER LINK
# ============================================================

def link_user(borrower_id):
    """PUT /api/borrowers/<id>/link-user — body: {user_id: N}"""
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    data = request.get_json() or {}
    user_id = data.get("user_id")

    if user_id is None:
        return error_response("invalid_input", "user_id is required", 400)

    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return error_response("invalid_input", "user_id must be an integer", 400)

    user = db.session.get(User, user_id)
    if not user:
        return error_response("not_found", "User not found", 404)

    # Check that the user isn't already linked to a *different* borrower
    existing_borrower = Borrower.query.filter(
        Borrower.user_id == user_id,
        Borrower.id != borrower_id,
    ).first()
    if existing_borrower:
        return error_response(
            "conflict",
            f"User #{user_id} ({user.email}) is already linked to borrower "
            f"{existing_borrower.borrower_number} ({existing_borrower.display_name})",
            409,
        )

    borrower.user_id = user_id
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_user_linked",
        details={
            "borrower_id": borrower.id,
            "borrower_number": borrower.borrower_number,
            "linked_user_id": user.id,
            "linked_user_email": user.email,
        },
    )

    return success_response(
        {"borrower": borrower.to_dict()},
        f"Borrower linked to User #{user.id} ({user.email})",
    )


def unlink_user(borrower_id):
    """PUT /api/borrowers/<id>/unlink-user"""
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    if borrower.user_id is None:
        return error_response("invalid_input", "Borrower is not linked to a user", 400)

    old_user_id = borrower.user_id
    borrower.user_id = None
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_user_unlinked",
        details={
            "borrower_id": borrower.id,
            "borrower_number": borrower.borrower_number,
            "unlinked_user_id": old_user_id,
        },
    )

    return success_response(
        {"borrower": borrower.to_dict()},
        "User unlinked from borrower",
    )


def auto_link_user_by_email(borrower_id):
    """PUT /api/borrowers/<id>/auto-link-by-email — finds a User with matching email and links it."""
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    borrower = db.session.get(Borrower, borrower_id)
    if not borrower:
        return error_response("not_found", "Borrower not found", 404)

    if borrower.user_id is not None:
        return error_response(
            "invalid_input",
            "Borrower is already linked to a user — unlink first",
            400,
        )

    if not borrower.email:
        return error_response("invalid_input", "Borrower has no email to match", 400)

    # Find a User with matching email (case-insensitive)
    user = User.query.filter(db.func.lower(User.email) == borrower.email.lower()).first()
    if not user:
        return error_response(
            "not_found",
            f"No user account found with email '{borrower.email}'",
            404,
        )

    # Check the user isn't already linked to a different borrower
    existing_borrower = Borrower.query.filter(
        Borrower.user_id == user.id,
        Borrower.id != borrower_id,
    ).first()
    if existing_borrower:
        return error_response(
            "conflict",
            f"User #{user.id} ({user.email}) is already linked to borrower "
            f"{existing_borrower.borrower_number}",
            409,
        )

    borrower.user_id = user.id
    db.session.commit()

    log_action(
        user_id=get_jwt_identity(),
        action="borrower_user_linked",
        details={
            "borrower_id": borrower.id,
            "borrower_number": borrower.borrower_number,
            "linked_user_id": user.id,
            "linked_user_email": user.email,
            "auto_linked": True,
        },
    )

    return success_response(
        {"borrower": borrower.to_dict()},
        f"Auto-linked to User #{user.id} ({user.email}) by email",
    )