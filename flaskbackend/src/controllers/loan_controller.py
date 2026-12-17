from flask import request
from flask_jwt_extended import get_jwt, get_jwt_identity

from src.extensions import db
from src.models.loan import Loan
from src.enums import LoanStatus
from src.utils.response import success_response, error_response
from src.services import loan_service
from src.services.audit_service import log_action   # ← ADD

VALID_STATUSES = {s.value for s in LoanStatus}

# State machine: which transitions are allowed from each state
VALID_TRANSITIONS = {
    "pending": {"approved", "rejected"},
    "approved": {"active", "rejected"},
    "active": {"paid", "defaulted", "closed"},
    # Terminal states: paid, rejected, closed, defaulted → no outgoing transitions
}


def create_loan(user_id):
    data = request.get_json() or {}

    required = ["amount", "interest_rate", "term_months"]
    if not all(k in data for k in required):
        return error_response("invalid_input", "Amount, interest rate, and term months are required", 400)

    try:
        amount = float(data["amount"])
        interest_rate = float(data["interest_rate"])
        term_months = int(data["term_months"])
    except (TypeError, ValueError):
        return error_response("invalid_input", "Amount and interest rate must be numbers; term must be an integer", 400)

    try:
        loan = Loan(
            borrower_id=user_id,
            amount=amount,
            interest_rate=interest_rate,
            term_months=term_months,
            purpose=data.get("purpose"),
        )
        loan.validate()

        db.session.add(loan)
        db.session.commit()

        # ✅ AUDIT: loan created
        log_action(
            user_id=user_id,
            action="loan_created",
            details={
                "loan_id": loan.id,
                "amount": amount,
                "term_months": term_months,
                "interest_rate": interest_rate,
            },
        )

        return success_response(data={"loan": loan.to_dict()}, message="Loan created successfully", status=201)
    except ValueError as e:
        db.session.rollback()
        return error_response("invalid_input", str(e), 400)
    except Exception:
        db.session.rollback()
        return error_response("server_error", "An unexpected error occurred", 500)


def get_loans(page=1, per_page=20):
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return error_response("forbidden", "Admin access required", 403)

    loans = Loan.query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response({
        "loans": [l.to_dict() for l in loans.items],
        "pagination": {
            "total": loans.total, "pages": loans.pages,
            "current_page": loans.page, "per_page": loans.per_page,
        },
    })


def get_user_loans(user_id):
    loans = Loan.query.filter_by(borrower_id=user_id).all()
    return success_response({"loans": [l.to_dict() for l in loans]})


def get_loan_details(loan_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"
    return loan_service.get_loan_details(loan_id=loan_id, user_id=current_user_id, is_admin=is_admin)


def get_loan_schedule(loan_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"
    return loan_service.get_repayment_schedule(loan_id=loan_id, user_id=current_user_id, is_admin=is_admin)


def update_loan_status(loan_id):
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return error_response("forbidden", "Admin access required", 403)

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

    # ⚠️ Validate transition
    if old_status == new_status:
        return error_response(
            "invalid_transition",
            f"Loan is already '{new_status}'",
            400,
        )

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

    # --- Apply transition ---
    loan.status = LoanStatus(new_status)
    db.session.commit()

    # ✅ AUDIT: pick the right action name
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