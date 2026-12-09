from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.controllers.loan_controller import (
    create_loan, get_loans, get_user_loans,
    get_loan_details, get_loan_schedule, update_loan_status,
)
from src.utils.decorators import validate_json, admin_required
from src.utils.validators import validate_loan_amount

loan_bp = Blueprint("loans", __name__, url_prefix="/api/loans")


@loan_bp.route("/apply", methods=["POST"])
@jwt_required()
@validate_json(
    ['amount', 'interest_rate', 'term_months'],
    custom_validators={'amount': validate_loan_amount},
)
def apply_loan_route():
    user_id = get_jwt_identity()
    return create_loan(user_id)


@loan_bp.route("", methods=["GET"])
@jwt_required()
@admin_required
def get_loans_route():
    """Admin-only: list all loans."""
    return get_loans()


@loan_bp.route("/my-loans", methods=["GET"])
@jwt_required()
def get_user_loans_route():
    """Self-service: list the authenticated user's own loans."""
    user_id = get_jwt_identity()
    return get_user_loans(user_id)


@loan_bp.route("/<int:loan_id>", methods=["GET"])
@jwt_required()
def get_loan_details_route(loan_id):
    """Fetch one loan; ownership enforced inside the controller."""
    return get_loan_details(loan_id)


@loan_bp.route("/<int:loan_id>/schedule", methods=["GET"])
@jwt_required()
def get_loan_schedule_route(loan_id):
    """Fetch the amortization schedule; ownership enforced inside the controller."""
    return get_loan_schedule(loan_id)


@loan_bp.route("/<int:loan_id>/status", methods=["PUT"])
@jwt_required()
@admin_required
def update_loan_status_route(loan_id):
    """Admin-only: approve/reject/close a loan."""
    return update_loan_status(loan_id)