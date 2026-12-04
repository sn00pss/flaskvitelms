from src.models.user import User
from src.models.loan import Loan
from src.models.audit_log import AuditLog
from src.utils.response import success_response, error_response
from src.extensions import db
from src.enums import LoanStatus

def dashboard(user_id):
    """Return admin dashboard welcome and quick stats."""
    user = User.query.get(user_id)
    return success_response(
        message='Welcome to the admin dashboard',
        data={
            'user': user.to_dict(),
            'quick_stats': {
                'unprocessed_loans': Loan.query.filter(Loan.status == LoanStatus.PENDING).count()
            }
        }
    )

def get_stats():
    """Return dashboard stats for admin."""
    stats = db.session.execute("""
        SELECT 
            (SELECT COUNT(*) FROM loans) AS total_loans,
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COALESCE(SUM(amount), 0) FROM payments) AS total_paid,
            (SELECT COUNT(*) FROM loans WHERE status = :active) AS active_loans,
            (SELECT COALESCE(SUM(amount), 0) FROM loans WHERE status = :active) AS active_loan_value
    """, {'active': LoanStatus.ACTIVE.name}).first()
    return success_response(data={
        "total_loans": getattr(stats, 'total_loans', 0),
        "total_users": getattr(stats, 'total_users', 0),
        "total_paid": float(getattr(stats, 'total_paid', 0) or 0),
        "active_loans": getattr(stats, 'active_loans', 0),
        "active_loan_value": float(getattr(stats, 'active_loan_value', 0) or 0)
    })

def get_audit_log(page, per_page, action=None, user_id=None):
    """Return paginated audit log for admin with filtering support."""
    query = AuditLog.query.order_by(AuditLog.created_at.desc())
    if action:
        query = query.filter(AuditLog.action == action)
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)
    logs = query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response(data={
        'logs': [log.to_dict() for log in logs.items],
        'pagination': {
            'total': logs.total,
            'pages': logs.pages,
            'current_page': logs.page,
            'per_page': logs.per_page,
            'has_next': logs.has_next,
            'has_prev': logs.has_prev
        }
    })