from src.models.transaction import Transaction
from src.extensions import db
from src.utils.response import success_response, error_response
from src.enums import TransactionType

def create_transaction(user_id, data):
    loan_id = data['loan_id']
    amount = data['amount']
    transaction_type = data['transaction_type']
    reference = data['reference']
    transaction = Transaction(
        loan_id=loan_id,
        payer_id=user_id,
        amount=amount,
        transaction_type=TransactionType[transaction_type.upper()],
        reference=reference
    )
    db.session.add(transaction)
    db.session.commit()
    return success_response(data={"transaction": transaction.to_dict()}, message="Transaction recorded successfully", status=201)

def get_transactions_by_loan(user_id, loan_id, page=1, per_page=20):
    transactions = Transaction.query.filter_by(loan_id=loan_id).order_by(Transaction.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    if transactions.items and transactions.items[0].payer_id != user_id:
        return error_response('unauthorized', 'Unauthorized to view these transactions', status=403)
    return success_response(
        data={
            "transactions": [txn.to_dict() for txn in transactions.items],
            "pagination": {
                "total": transactions.total,
                "pages": transactions.pages,
                "current_page": transactions.page,
                "per_page": transactions.per_page,
                "has_next": transactions.has_next,
                "has_prev": transactions.has_prev
            }
        }
    )

def get_transaction_details(user_id, transaction_id):
    transaction = Transaction.query.get_or_404(transaction_id)
    if transaction.payer_id != user_id:
        return error_response('unauthorized', 'Unauthorized to view this transaction', status=403)
    return success_response(data={"transaction": transaction.to_dict()})