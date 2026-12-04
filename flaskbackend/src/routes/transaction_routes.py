from flask import Blueprint
from src.controllers.transaction_controller import (
    create_transaction, get_transactions_by_loan, get_transaction_details
)

transaction_bp = Blueprint('transaction', __name__, url_prefix='/api/transactions')

@transaction_bp.route('', methods=['POST'])
def create_transaction_route():
    return create_transaction()

@transaction_bp.route('/loan/<int:loan_id>', methods=['GET'])
def get_transactions_by_loan_route(loan_id):
    return get_transactions_by_loan(loan_id)

@transaction_bp.route('/<int:transaction_id>', methods=['GET'])
def get_transaction_details_route(transaction_id):
    return get_transaction_details(transaction_id)