from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.controllers.payment_controller import (
    create_payment, get_payments, get_payment_details, process_payment_webhook,
)
from src.utils.webhook_verifier import verify_webhook_signature

payment_bp = Blueprint('payment', __name__, url_prefix='/api/payments')


@payment_bp.route('', methods=['POST'])
@jwt_required()
def create_payment_route():
    user_id = get_jwt_identity()
    return create_payment(user_id, request.get_json() or {})


@payment_bp.route('/loan/<int:loan_id>', methods=['GET'])
@jwt_required()
def get_payments_route(loan_id):
    user_id = get_jwt_identity()
    return get_payments(user_id, loan_id)


@payment_bp.route('/<int:payment_id>', methods=['GET'])
@jwt_required()
def get_payment_details_route(payment_id):
    user_id = get_jwt_identity()
    return get_payment_details(user_id, payment_id)


@payment_bp.route('/webhook', methods=['POST'])
def process_payment_webhook_route():
    """
    Public endpoint (payment processors can't use JWT).
    Authenticated via HMAC signature from the provider instead.
    """
    data = request.get_json() or {}
    signature_valid = verify_webhook_signature(request)
    return process_payment_webhook(data, signature_valid)