# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\services\loan_service.py
from datetime import datetime
from dateutil.relativedelta import relativedelta
from flask_jwt_extended import get_jwt

from src.extensions import db
from src.models.loan import Loan
from src.enums import LoanStatus, PaymentStatus
from src.utils.response import success_response, error_response


def generate_amortization_schedule(loan):
    schedule = []
    if not loan.term_months or loan.term_months <= 0:
        return schedule

    principal = float(loan.amount)
    monthly_rate = float(loan.interest_rate) / 100.0 / 12.0
    months = loan.term_months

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


def _user_can_access_loan(loan, user_id, is_admin):
    """
    Determine if the current user can access a loan.

    Allowed if:
      - user is admin/staff (is_admin=True)
      - loan.user_id == current_user  (user created it)
      - loan.borrower.user_id == current_user  (borrower is linked to this user)
      - email soft-match (legacy fallback)
    """
    if is_admin:
        return True
    if loan.user_id is not None and str(loan.user_id) == str(user_id):
        return True

    # NEW: check the borrower's linked user
    if loan.borrower and loan.borrower.user_id is not None:
        if str(loan.borrower.user_id) == str(user_id):
            return True

    # Legacy email soft-match (kept for backward compat)
    claims = get_jwt() or {}
    email = (claims.get("email") or "").lower()
    if email and loan.borrower and (loan.borrower.email or "").lower() == email:
        return True
    return False


def get_repayment_schedule(loan_id, user_id=None, is_admin=False):
    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    if not _user_can_access_loan(loan, user_id, is_admin):
        return error_response("forbidden", "You do not have access to this loan", 403)

    schedule = generate_amortization_schedule(loan)
    return success_response(data={"schedule": schedule}, message="Repayment schedule generated")


def get_loan_details(loan_id, user_id=None, is_admin=False):
    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    if not _user_can_access_loan(loan, user_id, is_admin):
        return error_response("forbidden", "You do not have access to this loan", 403)

    schedule = generate_amortization_schedule(loan)
    return success_response(
        data={
            "loan": loan.to_dict(include_payments=True),
            "amortization_schedule": schedule,
        },
        message="Loan details retrieved",
    )