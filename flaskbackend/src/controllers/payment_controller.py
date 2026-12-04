from src.models.payment import Payment
from src.models.loan import Loan
from src.enums import PaymentStatus
from src.extensions import db
from src.utils.response import success_response, error_response
import uuid

def create_payment(user_id, data):
    payment = Payment(
        loan_id=data['loan_id'],
        payer_id=user_id,
        amount=data['amount'],
        method=data['method'],
        transaction_reference=f"PYMT-{uuid.uuid4().hex[:8].upper()}"
    )
    db.session.add(payment)
    db.session.commit()
    return success_response(data={'payment': payment.to_dict()}, message='Payment initiated', status=201)

def get_payments(user_id, loan_id):
    loan = Loan.query.get_or_404(loan_id)
    if loan.borrower_id != user_id:
        return error_response('unauthorized', 'Unauthorized', status=403)
    payments = Payment.query.filter_by(loan_id=loan_id).order_by(Payment.created_at.desc()).all()
    return success_response(data={'payments': [p.to_dict() for p in payments]})

def get_payment_details(user_id, payment_id):
    payment = Payment.query.get(payment_id)
    if not payment:
        return error_response('not_found', "Payment not found", 404)
    loan = Loan.query.get_or_404(payment.loan_id)
    if loan.borrower_id != user_id:
        return error_response('unauthorized', 'Unauthorized', status=403)
    return success_response(data={'payment': payment.to_dict()})

def process_payment_webhook(data, signature_valid):
    if not signature_valid:
        return error_response('invalid_signature', 'Invalid webhook signature', status=403)
    transaction_ref = data.get('transaction_reference')
    status = data.get('status')
    if not transaction_ref or not status:
        return error_response('invalid_data', 'Invalid webhook data', status=400)
    payment = Payment.query.filter_by(transaction_reference=transaction_ref).first()
    if not payment:
        return error_response('not_found', 'Payment not found', status=404)
    if status in ['completed', 'success']:
        payment.status = PaymentStatus.COMPLETED
        loan = Loan.query.get(payment.loan_id)
        if hasattr(loan, 'update_balance'):
            loan.update_balance()
        db.session.commit()
    return success_response(message='Webhook processed successfully')