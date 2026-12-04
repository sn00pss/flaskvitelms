from src.extensions import db
from src.models.user import User
from src.models.loan import Loan
from src.models.payment import Payment
from src.enums import LoanStatus
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

def get_dashboard_stats():
    """Retrieve admin dashboard statistics."""
    try:
        total_users = db.session.query(User).count()
        total_loans = db.session.query(Loan).count()
        pending_loans = db.session.query(Loan).filter(Loan.status == LoanStatus.PENDING).count()
        total_payments = db.session.query(db.func.coalesce(db.func.sum(Payment.amount), 0)).scalar() or 0.0

        stats = {
            "total_users": total_users,
            "total_loans": total_loans,
            "pending_loans": pending_loans,
            "total_payments": float(total_payments)
        }
        logger.info("Dashboard stats retrieved successfully")
        return success_response(data=stats, message="Dashboard stats retrieved successfully")
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error retrieving dashboard stats: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to retrieve dashboard stats", status=500)