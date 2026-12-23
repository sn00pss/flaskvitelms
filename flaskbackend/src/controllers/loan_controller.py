# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\loan_controller.py
from flask import request
from flask_jwt_extended import get_jwt, get_jwt_identity

from src.extensions import db
from src.models.loan import Loan
from src.models.borrower import Borrower
from src.enums import LoanStatus
from src.utils.response import success_response, error_response
from src.services import loan_service
from src.services.audit_service import log_action
from src.services import borrower_service

VALID_STATUSES = {s.value for s in LoanStatus}

VALID_TRANSITIONS = {
    "pending": {"approved", "rejected"},
    "approved": {"active", "rejected"},
    "active": {"paid", "defaulted", "closed"},
}


def _claims():
    return get_jwt() or {}


def _is_admin():
    return _claims().get("role") == "admin"


def _is_admin_or_staff():
    return _claims().get("role") in {"admin", "staff"}


def _resolve_borrower(data, current_user_id):
    """
    Determine the Borrower for this loan:
      1) If body has borrower_id → must exist and be editable (admin/staff) OR
         the current user is allowed to act for that borrower.
      2) If body has none → fall back: find the Borrower linked to this User
         (currently by matching user.email — Phase 4 will add a proper FK).
    Returns (borrower, error_response).
    """
    borrower_id = data.get("borrower_id")
    if borrower_id is not None:
        try:
            borrower_id = int(borrower_id)
        except (TypeError, ValueError):
            return None, error_response("invalid_input", "borrower_id must be an integer", 400)

        borrower = db.session.get(Borrower, borrower_id)
        if not borrower:
            return None, error_response("not_found", "Borrower not found", 404)

        # Only admin/staff can create loans for OTHER borrowers
        if not _is_admin_or_staff():
            # Regular user: must match by email (soft link) — Phase 4 will use FK
            user_email = (_claims().get("email") or "").lower()
            if (borrower.email or "").lower() != user_email:
                return None, error_response("forbidden", "You cannot apply for this borrower", 403)
        return borrower, None

    # No borrower_id provided — try to find Borrower by current user's email
    user_email = (_claims().get("email") or "").lower()
    if user_email:
        borrower = Borrower.query.filter(db.func.lower(Borrower.email) == user_email).first()
        if borrower:
            return borrower, None

    return None, error_response(
        "invalid_input",
        "borrower_id is required (no borrower linked to your account)",
        400,
    )


def create_loan():
    """POST /api/loans/apply — accepts borrower_id (admin/staff) or uses linked borrower"""
    data = request.get_json() or {}
    current_user_id = get_jwt_identity()

    required = ["amount", "interest_rate", "term_months"]
    if not all(k in data for k in required):
        return error_response("invalid_input", "Amount, interest rate, and term months are required", 400)

    try:
        amount = float(data["amount"])
        interest_rate = float(data["interest_rate"])
        term_months = int(data["term_months"])
    except (TypeError, ValueError):
        return error_response("invalid_input", "Amount and interest rate must be numbers; term must be an integer", 400)

    borrower, err = _resolve_borrower(data, current_user_id)
    if err:
        return err

    # Restriction / active check
    allowed, reason = borrower_service.can_apply_for_loan(borrower)
    if not allowed:
        return error_response("borrower_restricted", reason, 403)

    try:
        loan = Loan(
            borrower_id=borrower.id,
            user_id=int(current_user_id) if current_user_id else None,
            amount=amount,
            interest_rate=interest_rate,
            term_months=term_months,
            purpose=data.get("purpose"),
        )
        loan.validate()

        db.session.add(loan)
        db.session.commit()

        log_action(
            user_id=current_user_id,
            action="loan_created",
            details={
                "loan_id": loan.id,
                "borrower_id": borrower.id,
                "borrower_number": borrower.borrower_number,
                "amount": amount,
                "term_months": term_months,
                "interest_rate": interest_rate,
            },
        )

        return success_response(
            data={"loan": loan.to_dict()},
            message="Loan created successfully",
            status=201,
        )
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception as e:
        db.session.rollback()
        return error_response("server_error", f"An unexpected error occurred: {e}", 500)


def get_loans(page=1, per_page=20):
    if not _is_admin_or_staff():
        return error_response("forbidden", "Admin or staff access required", 403)

    loans = Loan.query.order_by(Loan.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return success_response({
        "loans": [l.to_dict() for l in loans.items],
        "pagination": {
            "total": loans.total, "pages": loans.pages,
            "current_page": loans.page, "per_page": loans.per_page,
        },
    })


def get_user_loans():
    """
    GET /api/loans/my-loans — loans linked to the current user.
    Returns loans where:
      - loan.user_id == current_user (created the loan), OR
      - loan.borrower.user_id == current_user (borrower is linked to this user)
    """
    from sqlalchemy import or_
    current_user_id = get_jwt_identity()
    try:
        uid = int(current_user_id)
    except (TypeError, ValueError):
        return success_response({"loans": []})

    # Subquery: borrower IDs linked to this user
    linked_borrower_ids = (
        db.session.query(Borrower.id)
        .filter(Borrower.user_id == uid)
        .subquery()
    )

    loans = (
        Loan.query
        .filter(
            or_(
                Loan.user_id == uid,
                Loan.borrower_id.in_(db.session.query(linked_borrower_ids.c.id)),
            )
        )
        .order_by(Loan.created_at.desc())
        .all()
    )
    return success_response({"loans": [l.to_dict() for l in loans]})


def get_loan_details(loan_id):
    current_user_id = get_jwt_identity()
    is_admin = _is_admin() or _is_admin_or_staff()
    return loan_service.get_loan_details(
        loan_id=loan_id, user_id=current_user_id, is_admin=is_admin
    )


def get_loan_schedule(loan_id):
    current_user_id = get_jwt_identity()
    is_admin = _is_admin() or _is_admin_or_staff()
    return loan_service.get_repayment_schedule(
        loan_id=loan_id, user_id=current_user_id, is_admin=is_admin
    )


def update_loan_status(loan_id):
    if not _is_admin_or_staff():
        return error_response("forbidden", "Admin or staff access required", 403)

    data = request.get_json() or {}
    new_status = data.get("status")
    if new_status not in VALID_STATUSES:
        return error_response(
            "invalid_input",
            f"Invalid status. Must be one of: {sorted(VALID_STATUSES)}",
            400,
        )

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    old_status = loan.status.value if loan.status else None

    if old_status == new_status:
        return error_response("invalid_transition", f"Loan is already '{new_status}'", 400)

    allowed = VALID_TRANSITIONS.get(old_status, set())
    if new_status not in allowed:
        if not allowed:
            return error_response(
                "invalid_transition",
                f"Loan is in terminal state '{old_status}' — no further transitions allowed",
                400,
            )
        return error_response(
            "invalid_transition",
            f"Cannot transition from '{old_status}' to '{new_status}'. "
            f"Allowed: {sorted(allowed)}",
            400,
        )

    loan.status = LoanStatus(new_status)
    db.session.commit()

    if new_status == "approved":
        action = "loan_approved"
    elif new_status == "rejected":
        action = "loan_rejected"
    elif new_status == "active" and old_status == "approved":
        action = "loan_disbursed"
    else:
        action = "loan_status_changed"

    log_action(
        user_id=get_jwt_identity(),
        action=action,
        details={
            "loan_id": loan_id,
            "old_status": old_status,
            "new_status": new_status,
        },
    )

    return success_response({"loan": loan.to_dict()}, f"Loan status changed from '{old_status}' to '{new_status}'")