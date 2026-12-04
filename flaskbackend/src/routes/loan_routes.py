from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.controllers.loan_controller import (
    create_loan, get_loans, get_user_loans,
    get_loan_details, update_loan_status
)

loan_bp = Blueprint("loans", __name__, url_prefix="/api/loans")


@loan_bp.route("/apply", methods=["POST"])
@jwt_required()
def apply_loan_route():
    user_id = get_jwt_identity()
    return create_loan(user_id)


@loan_bp.route("", methods=["GET"])
@jwt_required()
def get_loans_route():
    return get_loans()


@loan_bp.route("/my-loans", methods=["GET"])
@jwt_required()
def get_user_loans_route():
    user_id = get_jwt_identity()
    return get_user_loans(user_id)


@loan_bp.route("/<int:loan_id>", methods=["GET"])
@jwt_required()
def get_loan_details_route(loan_id):
    return get_loan_details(loan_id)


@loan_bp.route("/<int:loan_id>/status", methods=["PUT"])
@jwt_required()
def update_loan_status_route(loan_id):
    return update_loan_status(loan_id)