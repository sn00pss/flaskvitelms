from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt

from src.models.loan import Loan
from src.utils.response import success_response, error_response
from src.enums import LoanStatus
import logging

logger = logging.getLogger(__name__)

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')


@analytics_bp.route('/loans', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_loan_analytics():
    """Get loan analytics (admin only)."""
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return error_response("forbidden", "Admin access required", 403)

    try:
        analytics = {
            'total_loans': Loan.query.count(),
            'active_loans': Loan.query.filter(Loan.status == LoanStatus.ACTIVE).count(),
            'pending_loans': Loan.query.filter(Loan.status == LoanStatus.PENDING).count(),
        }
        logger.info(f"Loan analytics retrieved: {analytics}")
        return success_response(
            data={'analytics': analytics},
            message="Analytics retrieved successfully",
        )
    except Exception as e:
        logger.error(f"Error retrieving loan analytics: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to retrieve analytics", 500)