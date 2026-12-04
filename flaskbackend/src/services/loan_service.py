from src.models.loan import Loan
from src.models.payment import Payment
from src.enums import LoanStatus, PaymentStatus
from src.extensions import db
from src.utils.response import success_response, error_response
from dateutil.relativedelta import relativedelta
from datetime import datetime

def generate_amortization_schedule(loan):
    """Generate amortization schedule for a fixed-rate loan."""
    schedule = []
    if not loan.term_months or loan.term_months <= 0:
        return schedule

    # Basic equal principal payment (not interest + principal for simplicity)
    principal = float(loan.amount)
    interest = float(loan.interest_rate) / 100.0
    months = loan.term_months
    monthly_interest = interest / 12

    # Calculate fixed monthly payment if interest > 0
    if interest > 0:
        monthly_payment = principal * (monthly_interest * (1 + monthly_interest) ** months) / ((1 + monthly_interest) ** months - 1)
    else:
        monthly_payment = principal / months

    start_date = loan.created_at or datetime.utcnow()
    for i in range(1, months + 1):
        due_date = (start_date + relativedelta(months=i)).date().isoformat()
        schedule.append({
            "month": i,
            "due_date": due_date,
            "amount_due": round(monthly_payment, 2)
        })
    return schedule

def get_repayment_schedule(loan_id):
    loan = Loan.query.get(loan_id)
    if not loan:
        return error_response('not_found', "Loan not found", 404)
    schedule = generate_amortization_schedule(loan)
    return success_response(data={'schedule': schedule}, message="Repayment schedule generated")

def get_loan_details(loan_id):
    loan = Loan.query.get(loan_id)
    if not loan:
        return error_response('not_found', "Loan not found", 404)
    schedule = generate_amortization_schedule(loan)
    return success_response(
        data={'loan': loan.to_dict(include_payments=True), 'amortization_schedule': schedule},
        message="Loan details retrieved"
    )