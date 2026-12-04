from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.loan import Loan
from src.models.user import User
from src.utils.response import success_response, error_response
from src.extensions import db
import logging

logger = logging.getLogger(__name__)

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')

@analytics_bp.route('/loans', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_loan_analytics():
    """Get loan analytics."""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user:
            return error_response('not_found', "User not found", 404)
        
        # Restrict to admin role (adjust based on role handling in User model)
        if user.role != 'admin':
            return error_response('unauthorized', "Only admins can view analytics", 403)
        
        # Check database connection
        if not db.session:
            raise RuntimeError("Database session not available")
        
        total_loans = Loan.query.count()
        active_loans = Loan.query.filter_by(status='active').count()
        pending_loans = Loan.query.filter_by(status='pending').count()
        analytics = {
            'total_loans': total_loans,
            'active_loans': active_loans,
            'pending_loans': pending_loans
        }
        logger.info(f"Loan analytics retrieved by user {user_id}: {analytics}")
        return success_response(data={'analytics': analytics}, message="Analytics retrieved successfully")
    except Exception as e:
        logger.error(f"Error retrieving loan analytics: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to retrieve analytics", 500)