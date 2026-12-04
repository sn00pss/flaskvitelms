from src.models.loan import Loan
from src.models.payment import Payment
from src.extensions import db
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def generate_loan_report(loan_id):
    """Generate a loan report summary."""
    try:
        loan = Loan.query.get_or_404(loan_id)
        payments = Payment.query.filter_by(loan_id=loan_id).all()
        total_paid = sum(p.amount for p in payments if getattr(p, 'status', None) and getattr(p.status, 'name', '') == 'COMPLETED')
        
        report = {
            "loan_id": loan.id,
            "borrower_id": loan.borrower_id,
            "amount": float(loan.amount),
            "interest_rate": float(loan.interest_rate),
            "term_months": loan.term_months,
            "status": loan.status.name,
            "total_paid": float(total_paid),
            "remaining_balance": float(loan.amount - total_paid),
            "payment_count": len(payments)
        }
        
        logger.info(f"Loan report generated for loan {loan_id}")
        return success_response(
            data={"report": report},
            message="Loan report generated successfully"
        )
    except Exception as e:
        logger.error(f"Error generating loan report: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to generate loan report", status=500)