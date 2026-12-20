# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\transaction_controller.py
from flask_jwt_extended import get_jwt

from src.models.transaction import Transaction
from src.models.loan import Loan
from src.extensions import db
from src.utils.response import success_response, error_response
from src.enums import TransactionType
import logging

logger = logging.getLogger(__name__)

REQUIRED_CREATE_FIELDS = ['loan_id', 'amount', 'transaction_type', 'reference']
MAX_PAGE_SIZE = 100


def _is_admin() -> bool:
    claims = get_jwt() or {}
    return claims.get("role") == "admin"


def _is_admin_or_staff() -> bool:
    claims = get_jwt() or {}
    return claims.get("role") in {"admin", "staff"}


def _get_loan_owned_or_admin(loan_id, user_id):
    """Fetch a loan, ensuring the current user owns it or is admin/staff."""
    from src.services.loan_service import _user_can_access_loan

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return None, error_response('not_found', "Loan not found", 404)

    if not _user_can_access_loan(loan, user_id, _is_admin() or _is_admin_or_staff()):
        return None, error_response('forbidden', "You do not have access to this loan", 403)

    return loan, None


def create_transaction(user_id, data):
    missing = [
        k for k in REQUIRED_CREATE_FIELDS
        if k not in data or data[k] in (None, '')
    ]
    if missing:
        return error_response(
            'invalid_input',
            f"Missing required fields: {', '.join(missing)}",
            400,
        )

    try:
        loan_id = int(data['loan_id'])
        amount = float(data['amount'])
        if amount <= 0:
            raise ValueError("amount must be positive")
    except (TypeError, ValueError) as e:
        return error_response('invalid_input', f"Invalid loan_id or amount: {e}", 400)

    try:
        tx_type = TransactionType(str(data['transaction_type']).lower())
    except ValueError:
        valid = [t.value for t in TransactionType]
        return error_response(
            'invalid_input',
            f"Invalid transaction_type. Must be one of: {', '.join(valid)}",
            400,
        )

    loan, err = _get_loan_owned_or_admin(loan_id, user_id)
    if err:
        return err

    try:
        transaction = Transaction(
            loan_id=loan.id,
            payer_id=int(user_id),
            amount=amount,
            transaction_type=tx_type,
            reference=str(data['reference']).strip(),
        )
        db.session.add(transaction)
        db.session.commit()
        logger.info(
            f"Transaction {transaction.reference} created by user {user_id} "
            f"({tx_type.value}, {amount}) for loan {loan.id}"
        )
        return success_response(
            data={"transaction": transaction.to_dict()},
            message="Transaction recorded successfully",
            status=201,
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating transaction: {e}", exc_info=True)
        return error_response('server_error', "Failed to create transaction", 500)


def get_transactions_by_loan(user_id, loan_id, page=1, per_page=20):
    per_page = min(max(int(per_page), 1), MAX_PAGE_SIZE)
    page = max(int(page), 1)

    loan, err = _get_loan_owned_or_admin(loan_id, user_id)
    if err:
        return err

    pagination = (
        Transaction.query
        .filter_by(loan_id=loan_id)
        .order_by(Transaction.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return success_response(data={
        "transactions": [txn.to_dict() for txn in pagination.items],
        "pagination": {
            "total": pagination.total,
            "pages": pagination.pages,
            "current_page": pagination.page,
            "per_page": pagination.per_page,
            "has_next": pagination.has_next,
            "has_prev": pagination.has_prev,
        },
    })


def get_transaction_details(user_id, transaction_id):
    from src.services.loan_service import _user_can_access_loan

    transaction = db.session.get(Transaction, transaction_id)
    if not transaction:
        return error_response('not_found', "Transaction not found", 404)

    # Check via the linked loan (ownership lives on the loan/borrower, not the transaction)
    loan = db.session.get(Loan, transaction.loan_id)
    if not loan:
        return error_response('not_found', "Associated loan not found", 404)

    if not _user_can_access_loan(loan, user_id, _is_admin() or _is_admin_or_staff()):
        return error_response('forbidden', "You do not have access to this transaction", 403)

    return success_response(data={"transaction": transaction.to_dict()})