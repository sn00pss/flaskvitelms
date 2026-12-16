from sqlalchemy import func

from src.models.user import User
from src.models.loan import Loan
from src.models.payment import Payment
from src.models.audit_log import AuditLog
from src.extensions import db
from src.enums import LoanStatus, PaymentStatus
from src.utils.response import success_response, error_response


def dashboard(user_id):
    """Return admin dashboard welcome."""
    user = db.session.get(User, int(user_id))
    if not user:
        return error_response('user_not_found', "User not found", 404)

    return success_response(
        message='Welcome to the admin dashboard',
        data={
            'user': user.to_dict(),
            'quick_stats': {
                'unprocessed_loans': (
                    Loan.query
                    .filter(Loan.status == LoanStatus.PENDING)
                    .count()
                ),
            },
        },
    )


def get_stats():
    """Return aggregate stats for admin dashboard."""
    total_loans = Loan.query.count()
    total_users = User.query.count()
    pending_loans = Loan.query.filter(Loan.status == LoanStatus.PENDING).count()

    # Only completed payments count as "paid"
    total_paid = (
        db.session.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == PaymentStatus.COMPLETED)
        .scalar()
        or 0.0
    )

    # ✅ FIX: "Active" loans include both APPROVED and ACTIVE states.
    # - APPROVED: admin approved the loan, waiting for disbursement
    # - ACTIVE: loan is disbursed and being repaid
    # Both represent loans that are currently "live" and not yet paid/closed.
    live_statuses = [LoanStatus.APPROVED, LoanStatus.ACTIVE]

    active_loans = Loan.query.filter(Loan.status.in_(live_statuses)).count()
    active_loan_value = (
        db.session.query(func.coalesce(func.sum(Loan.amount), 0))
        .filter(Loan.status.in_(live_statuses))
        .scalar()
        or 0.0
    )

    return success_response(data={
        "total_loans": total_loans,
        "total_users": total_users,
        "pending_loans": pending_loans,
        "total_paid": float(total_paid),
        "active_loans": active_loans,
        "active_loan_value": float(active_loan_value),
    })


def get_audit_log(page=1, per_page=20, action=None, user_id=None):
    """Paginated audit log for admin."""
    MAX_PAGE_SIZE = 100
    per_page = min(max(int(per_page), 1), MAX_PAGE_SIZE)
    page = max(int(page), 1)

    query = AuditLog.query.order_by(AuditLog.created_at.desc())
    if action:
        query = query.filter(AuditLog.action == action)
    if user_id:
        query = query.filter(AuditLog.user_id == int(user_id))

    logs = query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response(data={
        'logs': [log.to_dict() for log in logs.items],
        'pagination': {
            'total': logs.total,
            'pages': logs.pages,
            'current_page': logs.page,
            'per_page': logs.per_page,
            'has_next': logs.has_next,
            'has_prev': logs.has_prev,
        },
    })