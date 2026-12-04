from src.models.payment import Payment
from src.enums import PaymentStatus
from src.extensions import db
from src.utils.validators import validate_payment_amount
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def create_payment(loan_id, payer_id, amount, method, transaction_reference):
    """Create a loan payment with validation."""
    try:
        if not validate_payment_amount(amount):
            return error_response('invalid_amount', "Invalid payment amount: must be at least 10", status=400)

        existing_payment = Payment.query.filter_by(transaction_reference=transaction_reference).first()
        if existing_payment:
            return error_response('duplicate_transaction', "Duplicate transaction reference", status=400)

        payment = Payment(
            loan_id=loan_id,
            payer_id=payer_id,
            amount=amount,
            method=method,
            transaction_reference=transaction_reference,
            status=PaymentStatus.PENDING
        )
        db.session.add(payment)
        db.session.commit()
        logger.info(f"Payment created: {amount} for Loan {loan_id}")
        return success_response(
            data={"payment": payment.to_dict()},
            message="Payment created successfully",
            status=201
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating payment: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to create payment", status=500)