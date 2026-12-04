from flask import Blueprint
from src.controllers.payment_controller import (
    create_payment, get_payments, get_payment_details, process_payment_webhook
)

payment_bp = Blueprint('payment', __name__, url_prefix='/api/payments')

@payment_bp.route('', methods=['POST'])
def create_payment_route():
    return create_payment()

@payment_bp.route('/loan/<int:loan_id>', methods=['GET'])
def get_payments_route(loan_id):
    return get_payments(loan_id)

@payment_bp.route('/<int:payment_id>', methods=['GET'])
def get_payment_details_route(payment_id):
    return get_payment_details(payment_id)

@payment_bp.route('/webhook', methods=['POST'])
def process_payment_webhook_route():
    return process_payment_webhook()