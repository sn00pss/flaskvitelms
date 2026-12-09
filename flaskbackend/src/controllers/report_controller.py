from flask_jwt_extended import get_jwt, get_jwt_identity
from src.utils.response import success_response, error_response
from src.models.loan import Loan
from src.extensions import db
from src.enums import PaymentStatus


def get_loan_report(loan_id):
    """Generate a loan report. Enforces ownership unless admin."""
    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response('not_found', "Loan not found", 404)

    if not is_admin and loan.borrower_id != int(current_user_id):
        return error_response('forbidden', "You do not have access to this loan", 403)

    # Compute summary
    payments = loan.payments.all()
    total_paid = sum(
        float(p.amount) for p in payments
        if p.status == PaymentStatus.COMPLETED
    )

    report = {
        "loan_id": loan.id,
        "borrower_id": loan.borrower_id,
        "amount": float(loan.amount),
        "interest_rate": float(loan.interest_rate),
        "term_months": loan.term_months,
        "status": loan.status.value if loan.status else None,
        "total_paid": float(total_paid),
        "remaining_balance": float(loan.amount) - float(total_paid),
        "payment_count": len(payments),
    }

    return success_response(
        data={'report': report},
        message="Loan report generated successfully",
    )