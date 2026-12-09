from datetime import datetime
from dateutil.relativedelta import relativedelta

from src.extensions import db
from src.models.loan import Loan
from src.models.payment import Payment
from src.enums import LoanStatus, PaymentStatus
from src.utils.response import success_response, error_response


def generate_amortization_schedule(loan):
    """
    Full amortization schedule with principal/interest split.
    Returns: [{month, due_date, payment, principal, interest, balance}]
    """
    schedule = []
    if not loan.term_months or loan.term_months <= 0:
        return schedule

    principal = float(loan.amount)
    monthly_rate = float(loan.interest_rate) / 100.0 / 12.0
    months = loan.term_months

    # Annuity formula with underflow guard
    if monthly_rate > 0:
        factor = (1 + monthly_rate) ** months
        monthly_payment = (
            principal / months
            if factor == 1.0
            else principal * (monthly_rate * factor) / (factor - 1)
        )
    else:
        monthly_payment = principal / months

    start_date = loan.created_at or datetime.utcnow()
    remaining_balance = principal

    for i in range(1, months + 1):
        due_date = (start_date + relativedelta(months=i)).date().isoformat()
        interest_portion = round(remaining_balance * monthly_rate, 2)

        if i == months:
            principal_portion = round(remaining_balance, 2)
            payment = round(principal_portion + interest_portion, 2)
        else:
            principal_portion = round(monthly_payment - interest_portion, 2)
            payment = round(monthly_payment, 2)

        remaining_balance = round(remaining_balance - principal_portion, 2)
        if abs(remaining_balance) < 0.01:
            remaining_balance = 0.0

        schedule.append({
            "month": i,
            "due_date": due_date,
            "payment": payment,
            "principal": principal_portion,
            "interest": interest_portion,
            "balance": max(remaining_balance, 0.0),
        })

    return schedule


def get_repayment_schedule(loan_id, user_id=None, is_admin=False):
    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response('not_found', "Loan not found", 404)

    # ⬇️ FIX: cast user_id to int for proper comparison
    if not is_admin and user_id is not None and loan.borrower_id != int(user_id):
        return error_response('forbidden', "You do not have access to this loan", 403)

    schedule = generate_amortization_schedule(loan)
    return success_response(data={'schedule': schedule}, message="Repayment schedule generated")


def get_loan_details(loan_id, user_id=None, is_admin=False):
    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response('not_found', "Loan not found", 404)

    # ⬇️ FIX: cast user_id to int for proper comparison
    if not is_admin and user_id is not None and loan.borrower_id != int(user_id):
        return error_response('forbidden', "You do not have access to this loan", 403)

    schedule = generate_amortization_schedule(loan)
    return success_response(
        data={
            'loan': loan.to_dict(include_payments=True),
            'amortization_schedule': schedule,
        },
        message="Loan details retrieved",
    )