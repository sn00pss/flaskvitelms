# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\routes\loan_routes.py
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.controllers.loan_controller import (
    create_loan, get_loans, get_user_loans,
    get_loan_details, get_loan_schedule, update_loan_status,
)
from src.utils.decorators import validate_json, admin_required
from src.utils.validators import validate_loan_amount

loan_bp = Blueprint("loans", __name__, url_prefix="/api/loans")


@loan_bp.route("/apply", methods=["POST"], strict_slashes=False)
@jwt_required()
@validate_json(
    ['amount', 'interest_rate', 'term_months'],
    custom_validators={'amount': validate_loan_amount},
)
def apply_loan_route():
    # Controller now resolves borrower_id from body (admin/staff) or via
    # linked borrower (regular user) — no user_id argument needed.
    return create_loan()


@loan_bp.route("", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_loans_route():
    """Admin or staff: list all loans with optional pagination."""
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    return get_loans(page=page, per_page=per_page)


@loan_bp.route("/my-loans", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_user_loans_route():
    """Self-service: list the authenticated user's own loans."""
    # Controller reads the current user from JWT internally
    return get_user_loans()


@loan_bp.route("/<int:loan_id>", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_loan_details_route(loan_id):
    """Fetch one loan; ownership enforced inside the controller."""
    return get_loan_details(loan_id)


@loan_bp.route("/<int:loan_id>/schedule", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_loan_schedule_route(loan_id):
    """Fetch the amortization schedule; ownership enforced inside the controller."""
    return get_loan_schedule(loan_id)


@loan_bp.route("/<int:loan_id>/status", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_loan_status_route(loan_id):
    """Admin or staff: approve/reject/close a loan."""
    return update_loan_status(loan_id)