from src.models.transaction import Transaction
from src.enums import TransactionType
from src.extensions import db
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def create_transaction(loan_id, payer_id, amount, transaction_type, reference):
    """Record a new financial transaction."""
    try:
        if transaction_type not in TransactionType.__members__:
            return error_response('invalid_type', f"Invalid transaction type: {transaction_type}", status=400)

        transaction = Transaction(
            loan_id=loan_id,
            payer_id=payer_id,
            amount=amount,
            transaction_type=TransactionType[transaction_type],
            reference=reference
        )
        db.session.add(transaction)
        db.session.commit()
        logger.info(f"Transaction created: {transaction_type} - {amount} for Loan {loan_id}")
        return success_response(
            data={"transaction": transaction.to_dict()},
            message="Transaction recorded successfully",
            status=201
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating transaction: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to create transaction", status=500)

def get_transactions_by_loan(loan_id):
    """Retrieve all transactions associated with a loan."""
    try:
        transactions = Transaction.query.filter_by(loan_id=loan_id).all()
        logger.info(f"Retrieved transactions for loan {loan_id}")
        return success_response(
            data={"transactions": [txn.to_dict() for txn in transactions]},
            message="Transactions retrieved successfully"
        )
    except Exception as e:
        logger.error(f"Error retrieving transactions: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to retrieve transactions", status=500)