from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from src.controllers.transaction_controller import (
    create_transaction, get_transactions_by_loan, get_transaction_details,
)

transaction_bp = Blueprint('transaction', __name__, url_prefix='/api/transactions')


@transaction_bp.route('', methods=['POST'])
@jwt_required()
def create_transaction_route():
    return create_transaction(get_jwt_identity(), request.get_json() or {})


@transaction_bp.route('/loan/<int:loan_id>', methods=['GET'])
@jwt_required()
def get_transactions_by_loan_route(loan_id):
    page = request.args.get('page', default=1, type=int)
    per_page = request.args.get('per_page', default=20, type=int)
    return get_transactions_by_loan(get_jwt_identity(), loan_id, page, per_page)


@transaction_bp.route('/<int:transaction_id>', methods=['GET'])
@jwt_required()
def get_transaction_details_route(transaction_id):
    return get_transaction_details(get_jwt_identity(), transaction_id)