from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt
from collections import defaultdict

from src.models.loan import Loan
from src.models.payment import Payment
from src.models.user import User
from src.enums import LoanStatus, PaymentStatus
from src.utils.response import success_response, error_response
import logging

logger = logging.getLogger(__name__)

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')


@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_analytics_summary():
    """
    Rich analytics for the admin dashboard.

    Returns:
      - totals: total_loans, total_users, total_paid, total_disbursed, total_interest_earned
      - status_breakdown: { status: { count, value } }
      - monthly_loans: { "YYYY-MM": count }
      - monthly_payments: { "YYYY-MM": total_amount }
      - top_borrowers: [ { user_id, name, email, loan_count, total_amount } ]
      - recent_loans: [ ... last 5 loans ... ]
    """
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return error_response("forbidden", "Admin access required", 403)

    try:
        # ---------- Totals ----------
        loans = Loan.query.all()
        payments = Payment.query.all()
        users = User.query.all()

        total_loans = len(loans)
        total_users = len(users)
        total_paid = sum(
            float(p.amount) for p in payments
            if p.status == PaymentStatus.COMPLETED
        )

        # ---------- Status breakdown ----------
        status_breakdown = {}
        for s in LoanStatus:
            status_breakdown[s.value] = {"count": 0, "value": 0.0}

        for loan in loans:
            key = loan.status.value if loan.status else "unknown"
            status_breakdown.setdefault(key, {"count": 0, "value": 0.0})
            status_breakdown[key]["count"] += 1
            status_breakdown[key]["value"] += float(loan.amount)

        # ---------- Disbursed value + interest earned ----------
        # Disbursed = loans that are active/paid (money was released)
        disbursed_statuses = {"active", "paid", "defaulted", "closed"}
        total_disbursed = sum(
            float(loan.amount) for loan in loans
            if (loan.status.value if loan.status else "") in disbursed_statuses
        )

        # Interest earned = total paid - principal portion paid
        # Simplified: total_paid - (total principal of paid+active loans that are fully paid)
        # Better approximation: use the loan's total interest from amortization
        # For now, we approximate as total_paid - sum(principal of fully paid loans)
        paid_loans = [l for l in loans if l.status and l.status.value == "paid"]
        total_interest_earned = sum(
            _estimate_interest_earned(loan, payments) for loan in paid_loans
        )

        # ---------- Monthly trends ----------
        monthly_loans = defaultdict(int)
        monthly_payments = defaultdict(float)

        for loan in loans:
            if loan.created_at:
                key = loan.created_at.strftime("%Y-%m")
                monthly_loans[key] += 1

        for payment in payments:
            if payment.status == PaymentStatus.COMPLETED and payment.created_at:
                key = payment.created_at.strftime("%Y-%m")
                monthly_payments[key] += float(payment.amount)

        # ---------- Top borrowers ----------
        borrower_stats = defaultdict(lambda: {"loan_count": 0, "total_amount": 0.0, "paid": 0.0})
        loan_by_id = {l.id: l for l in loans}

        for loan in loans:
            bid = loan.borrower_id
            borrower_stats[bid]["loan_count"] += 1
            borrower_stats[bid]["total_amount"] += float(loan.amount)

        for payment in payments:
            if payment.status == PaymentStatus.COMPLETED:
                loan = loan_by_id.get(payment.loan_id)
                if loan:
                    borrower_stats[loan.borrower_id]["paid"] += float(payment.amount)

        # Attach user names
        user_by_id = {u.id: u for u in users}
        top_borrowers = []
        for bid, stats in borrower_stats.items():
            user = user_by_id.get(bid)
            top_borrowers.append({
                "user_id": bid,
                "name": user.name if user else f"User #{bid}",
                "email": user.email if user else "",
                "loan_count": stats["loan_count"],
                "total_amount": stats["total_amount"],
                "paid": stats["paid"],
            })
        top_borrowers.sort(key=lambda x: -x["total_amount"])
        top_borrowers = top_borrowers[:5]

        # ---------- Recent loans ----------
        recent_loans = sorted(
            loans,
            key=lambda l: l.created_at or "",
            reverse=True
        )[:5]

        recent_loans_data = []
        for loan in recent_loans:
            user = user_by_id.get(loan.borrower_id)
            recent_loans_data.append({
                "id": loan.id,
                "borrower_name": user.name if user else f"User #{loan.borrower_id}",
                "amount": float(loan.amount),
                "status": loan.status.value if loan.status else "unknown",
                "created_at": loan.created_at.isoformat() if loan.created_at else None,
            })

        return success_response(data={
            "totals": {
                "total_loans": total_loans,
                "total_users": total_users,
                "total_paid": float(total_paid),
                "total_disbursed": float(total_disbursed),
                "total_interest_earned": float(total_interest_earned),
            },
            "status_breakdown": status_breakdown,
            "monthly_loans": dict(monthly_loans),
            "monthly_payments": dict(monthly_payments),
            "top_borrowers": top_borrowers,
            "recent_loans": recent_loans_data,
        }, message="Analytics summary retrieved")

    except Exception as e:
        logger.error(f"Error computing analytics: {e}", exc_info=True)
        return error_response('server_error', "Failed to compute analytics", 500)


def _estimate_interest_earned(loan, payments):
    """
    Estimate interest earned on a fully-paid loan.

    For a loan with amount P, rate r (annual), term n months:
    total_interest = P * ((1 + r/12)^n - 1) approximately
    Or: (monthly_payment * n) - P

    Since we already have all payments, we can sum them and subtract P.
    """
    loan_payments = [p for p in payments if p.loan_id == loan.id and p.status == PaymentStatus.COMPLETED]
    total_paid = sum(float(p.amount) for p in loan_payments)
    interest = total_paid - float(loan.amount)
    return max(interest, 0.0)