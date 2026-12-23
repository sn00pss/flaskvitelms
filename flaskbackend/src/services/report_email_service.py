# flaskbackend/src/services/report_email_service.py
from datetime import datetime, timedelta
from flask import current_app, render_template
from flask_mail import Message
from src.extensions import db, mail
from src.models.loan import Loan
from src.models.payment import Payment
from src.models.borrower import Borrower
from src.models.user import User
from src.enums import LoanStatus, PaymentStatus
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)


def gather_summary_stats(period_days=7):
    """Return dict of summary stats for the last N days + all-time totals."""
    since = datetime.utcnow() - timedelta(days=period_days)

    # All-time
    total_loans = Loan.query.count()
    total_borrowers = Borrower.query.count()
    total_users = User.query.count()

    total_paid_all = (
        db.session.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == PaymentStatus.COMPLETED)
        .scalar()
        or 0
    )

    # Status breakdown
    status_counts = {}
    for status in LoanStatus:
        status_counts[status.value] = Loan.query.filter_by(status=status).count()

    # Active loan value
    active_loan_value = (
        db.session.query(func.coalesce(func.sum(Loan.amount), 0))
        .filter(Loan.status.in_([LoanStatus.APPROVED, LoanStatus.ACTIVE]))
        .scalar()
        or 0
    )

    # Period stats
    new_loans = Loan.query.filter(Loan.created_at >= since).count()
    new_borrowers = Borrower.query.filter(Borrower.created_at >= since).count()
    new_payments = (
        db.session.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.status == PaymentStatus.COMPLETED, Payment.created_at >= since)
        .scalar()
        or 0
    )

    # Top borrowers
    top = (
        db.session.query(
            Borrower.id,
            Borrower.borrower_number,
            Borrower.first_name,
            Borrower.last_name,
            Borrower.business_name,
            func.count(Loan.id).label("loan_count"),
            func.coalesce(func.sum(Loan.amount), 0).label("total_amount"),
        )
        .join(Loan, Loan.borrower_id == Borrower.id)
        .group_by(Borrower.id)
        .order_by(func.sum(Loan.amount).desc())
        .limit(5)
        .all()
    )

    top_borrowers = []
    for row in top:
        display_name = row.business_name or " ".join(
            p for p in [row.first_name, row.last_name] if p
        ) or f"Borrower #{row.id}"
        top_borrowers.append({
            "id": row.id,
            "borrower_number": row.borrower_number,
            "display_name": display_name,
            "loan_count": row.loan_count,
            "total_amount": float(row.total_amount),
        })

    return {
        "generated_at": datetime.utcnow().isoformat(),
        "period_days": period_days,
        "totals": {
            "total_loans": total_loans,
            "total_borrowers": total_borrowers,
            "total_users": total_users,
            "total_paid_all_time": float(total_paid_all),
            "active_loan_value": float(active_loan_value),
        },
        "status_breakdown": status_counts,
        "period": {
            "new_loans": new_loans,
            "new_borrowers": new_borrowers,
            "new_payments_amount": float(new_payments),
        },
        "top_borrowers": top_borrowers,
    }


def send_summary_email(recipients=None, period_days=7):
    """
    Generate a summary email and send it.
    recipients: list of emails; defaults to REPORT_RECIPIENTS env var.
    Returns (ok, error_message).
    """
    app = current_app._get_current_object()

    if recipients is None:
        raw = app.config.get("REPORT_RECIPIENTS", "")
        recipients = [e.strip() for e in raw.split(",") if e.strip()]
    if not recipients:
        return False, "No recipients configured (REPORT_RECIPIENTS env var is empty)"

    stats = gather_summary_stats(period_days=period_days)
    subject = f"SIX3ZERO LMS — {'Weekly' if period_days == 7 else f'{period_days}-Day'} Summary Report"

    try:
        html_body = render_template(
            "emails/summary_report.html",
            stats=stats,
            generated_at=datetime.utcnow().strftime("%B %d, %Y %I:%M %p UTC"),
            current_year=app.config.get("CURRENT_YEAR", datetime.utcnow().year),
            logo_url=app.config.get("LOGO_URL", ""),
        )
    except Exception:
        # Fallback — plain HTML if template missing
        html_body = f"""
        <h2>{subject}</h2>
        <p>Generated: {stats['generated_at']}</p>
        <ul>
          <li>Total Loans: {stats['totals']['total_loans']}</li>
          <li>Total Borrowers: {stats['totals']['total_borrowers']}</li>
          <li>Active Loan Value: PHP {stats['totals']['active_loan_value']:,.2f}</li>
          <li>Total Paid All-Time: PHP {stats['totals']['total_paid_all_time']:,.2f}</li>
        </ul>
        """

    msg = Message(
        subject=subject,
        sender=app.config.get("MAIL_DEFAULT_SENDER"),
        recipients=recipients,
        html=html_body,
    )

    try:
        mail.send(msg)
        logger.info(f"Summary report sent to {recipients}")
        return True, None
    except Exception as e:
        logger.error(f"Failed to send summary report: {e}", exc_info=True)
        return False, str(e)