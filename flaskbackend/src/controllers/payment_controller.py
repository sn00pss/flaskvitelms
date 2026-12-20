# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\payment_controller.py
import uuid
import logging

from flask_jwt_extended import get_jwt
from src.models.payment import Payment
from src.models.loan import Loan
from src.enums import PaymentStatus
from src.extensions import db
from src.utils.response import success_response, error_response
from src.services.audit_service import log_action

logger = logging.getLogger(__name__)

REQUIRED_CREATE_FIELDS = ['loan_id', 'amount', 'method']

WEBHOOK_STATUS_MAP = {
    'completed': PaymentStatus.COMPLETED,
    'success': PaymentStatus.COMPLETED,
    'failed': PaymentStatus.FAILED,
    'cancelled': PaymentStatus.CANCELLED,
    'refunded': PaymentStatus.REFUNDED,
}


def _is_admin() -> bool:
    claims = get_jwt() or {}
    return claims.get("role") == "admin"


def _is_admin_or_staff() -> bool:
    claims = get_jwt() or {}
    return claims.get("role") in {"admin", "staff"}


def _get_loan_owned_or_admin(loan_id, user_id):
    """
    Fetch a loan, ensuring the current user owns it or is admin/staff.

    Ownership check now uses loan_service._user_can_access_loan (which handles
    the new Borrower FK: loan.user_id == current user, or email soft-link).
    """
    from src.services.loan_service import _user_can_access_loan

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return None, error_response('not_found', "Loan not found", 404)

    if not _user_can_access_loan(loan, user_id, _is_admin() or _is_admin_or_staff()):
        return None, error_response('forbidden', "You do not have access to this loan", 403)

    return loan, None


def create_payment(user_id, data):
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

    loan, err = _get_loan_owned_or_admin(loan_id, user_id)
    if err:
        return err

    try:
        payment = Payment(
            loan_id=loan.id,
            payer_id=int(user_id),
            amount=amount,
            method=data['method'],
            transaction_reference=f"PYMT-{uuid.uuid4().hex[:8].upper()}",
            status=PaymentStatus.COMPLETED,
        )
        db.session.add(payment)
        db.session.commit()

        loan.update_balance()
        db.session.commit()

        logger.info(f"Payment {payment.transaction_reference} created for loan {loan.id} by user {user_id}")

        log_action(
            user_id=user_id,
            action="payment_created",
            details={
                "payment_id": payment.id,
                "loan_id": loan.id,
                "amount": amount,
                "reference": payment.transaction_reference,
            },
        )

        return success_response(
            data={'payment': payment.to_dict()},
            message='Payment initiated',
            status=201,
        )
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating payment: {e}", exc_info=True)
        return error_response('server_error', "Failed to create payment", 500)


def get_payments(user_id, loan_id):
    loan, err = _get_loan_owned_or_admin(loan_id, user_id)
    if err:
        return err

    payments = (
        Payment.query
        .filter_by(loan_id=loan_id)
        .order_by(Payment.created_at.desc())
        .all()
    )
    return success_response(data={'payments': [p.to_dict() for p in payments]})


def get_payment_details(user_id, payment_id):
    from src.services.loan_service import _user_can_access_loan

    payment = db.session.get(Payment, payment_id)
    if not payment:
        return error_response('not_found', "Payment not found", 404)

    loan = db.session.get(Loan, payment.loan_id)
    if not loan:
        return error_response('not_found', "Associated loan not found", 404)

    if not _user_can_access_loan(loan, user_id, _is_admin() or _is_admin_or_staff()):
        return error_response('forbidden', "You do not have access to this payment", 403)

    return success_response(data={'payment': payment.to_dict()})


def process_payment_webhook(data, signature_valid):
    if not signature_valid:
        logger.warning("Webhook rejected: invalid signature")
        return error_response('invalid_signature', 'Invalid webhook signature', 403)

    transaction_ref = data.get('transaction_reference')
    status = data.get('status')
    if not transaction_ref or not status:
        return error_response('invalid_data', 'Invalid webhook data', 400)

    payment = Payment.query.filter_by(transaction_reference=transaction_ref).first()
    if not payment:
        logger.warning(f"Webhook for unknown transaction: {transaction_ref}")
        return error_response('not_found', 'Payment not found', 404)

    if payment.status in (PaymentStatus.COMPLETED, PaymentStatus.REFUNDED):
        return success_response(message='Webhook already processed')

    new_status = WEBHOOK_STATUS_MAP.get(status)
    if not new_status:
        return error_response('invalid_status', f'Unknown status: {status}', 400)

    payment.status = new_status

    if new_status == PaymentStatus.COMPLETED:
        loan = db.session.get(Loan, payment.loan_id)
        if loan:
            loan.update_balance()

    db.session.commit()
    logger.info(f"Webhook processed: {transaction_ref} → {new_status.value}")

    log_action(
        user_id=None,
        action="webhook_processed",
        details={
            "payment_id": payment.id,
            "transaction_reference": transaction_ref,
            "new_status": new_status.value,
        },
    )

    return success_response(message='Webhook processed successfully')