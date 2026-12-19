# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\controllers\report_controller.py
import csv
import io
from datetime import datetime

from flask import Response, request
from flask_jwt_extended import get_jwt, get_jwt_identity

from src.extensions import db
from src.models.loan import Loan
from src.models.payment import Payment
from src.enums import LoanStatus, PaymentStatus
from src.utils.response import success_response, error_response


# ============================================================
# Existing loan report (JSON) — kept as-is
# ============================================================
def get_loan_report(loan_id):
    """Generate a loan report. Enforces ownership unless admin."""
    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    if not is_admin and loan.borrower_id != int(current_user_id):
        return error_response("forbidden", "You do not have access to this loan", 403)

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
        data={"report": report},
        message="Loan report generated successfully",
    )


# ============================================================
# Helpers for CSV/PDF exports
# ============================================================
def _is_admin() -> bool:
    claims = get_jwt() or {}
    return claims.get("role") == "admin"


def _parse_filters():
    q = request.args
    return {
        "start_date": q.get("start_date"),
        "end_date": q.get("end_date"),
        "status": q.get("status"),
    }


def _date_range_clauses(model, start, end):
    clauses = []
    if start:
        try:
            start_dt = datetime.strptime(start, "%Y-%m-%d")
            clauses.append(model.created_at >= start_dt)
        except ValueError:
            pass
    if end:
        try:
            end_dt = datetime.strptime(end, "%Y-%m-%d").replace(hour=23, minute=59, second=59)
            clauses.append(model.created_at <= end_dt)
        except ValueError:
            pass
    return clauses


def _require_reportlab():
    try:
        from reportlab.lib.pagesizes import letter, landscape  # noqa: F401
        from reportlab.lib import colors  # noqa: F401
        from reportlab.platypus import (  # noqa: F401
            SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
        )
        from reportlab.lib.styles import getSampleStyleSheet  # noqa: F401
        from reportlab.lib.units import inch  # noqa: F401
        return True, None
    except ImportError:
        return False, error_response(
            "server_error",
            "PDF export requires reportlab. Add `reportlab` to requirements.txt.",
            500,
        )


# ============================================================
# LOANS CSV
# ============================================================
def export_loans_csv():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    filters = _parse_filters()
    query = Loan.query
    for clause in _date_range_clauses(Loan, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)
    if filters["status"] and filters["status"] in {s.value for s in LoanStatus}:
        query = query.filter(Loan.status == LoanStatus(filters["status"]))

    loans = query.order_by(Loan.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Loan ID", "Borrower ID", "Borrower Name", "Borrower Email",
        "Amount", "Interest Rate (%)", "Term (months)", "Status", "Purpose",
        "Total Interest", "Total Owed", "Total Paid", "Remaining Balance",
        "Created At",
    ])

    for loan in loans:
        borrower = loan.borrower
        writer.writerow([
            loan.id,
            loan.borrower_id,
            borrower.name if borrower else "",
            borrower.email if borrower else "",
            f"{float(loan.amount):.2f}",
            f"{float(loan.interest_rate):.2f}",
            loan.term_months,
            loan.status.value if loan.status else "",
            loan.purpose or "",
            f"{loan.get_total_interest():.2f}",
            f"{loan.get_total_owed():.2f}",
            f"{loan.get_total_paid():.2f}",
            f"{loan.get_remaining_balance():.2f}",
            loan.created_at.isoformat() if loan.created_at else "",
        ])

    filename = f"loans_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# LOANS PDF
# ============================================================
def export_loans_pdf():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    ok, err = _require_reportlab()
    if not ok:
        return err

    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import inch

    filters = _parse_filters()
    query = Loan.query
    for clause in _date_range_clauses(Loan, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)
    if filters["status"] and filters["status"] in {s.value for s in LoanStatus}:
        query = query.filter(Loan.status == LoanStatus(filters["status"]))

    loans = query.order_by(Loan.created_at.desc()).all()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(letter),
        leftMargin=0.4 * inch,
        rightMargin=0.4 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph("SIX3ZERO LMS — Loans Report", styles["Title"]),
        Paragraph(
            f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | "
            f"Count: {len(loans)}",
            styles["Normal"],
        ),
        Spacer(1, 0.2 * inch),
    ]

    headers = [
        "ID", "Borrower", "Amount", "Rate", "Term", "Status",
        "Total Paid", "Remaining", "Created",
    ]
    data = [headers]
    for l in loans:
        b = l.borrower
        data.append([
            str(l.id),
            f"{b.name if b else ''} ({b.email if b else ''})"[:30],
            f"PHP {float(l.amount):,.2f}",
            f"{float(l.interest_rate):.2f}%",
            f"{l.term_months}m",
            (l.status.value if l.status else "").upper(),
            f"PHP {float(l.get_total_paid()):,.2f}",
            f"PHP {float(l.get_remaining_balance()):,.2f}",
            l.created_at.strftime("%Y-%m-%d") if l.created_at else "",
        ])

    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#fee2e2")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#7f1d1d")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f3d1d1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7f7")]),
        ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
    ]))
    story.append(table)
    doc.build(story)
    buffer.seek(0)

    filename = f"loans_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    return Response(
        buffer.getvalue(),
        mimetype="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# PAYMENTS CSV
# ============================================================
def export_payments_csv():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    filters = _parse_filters()
    query = Payment.query
    for clause in _date_range_clauses(Payment, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)

    payments = query.order_by(Payment.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Payment ID", "Loan ID", "Borrower", "Amount",
        "Method", "Reference", "Status", "Created At",
    ])

    for p in payments:
        loan = p.loan
        borrower = loan.borrower if loan else None
        writer.writerow([
            p.id,
            p.loan_id,
            f"{borrower.name if borrower else ''} ({borrower.email if borrower else ''})",
            f"{float(p.amount):.2f}",
            p.method or "",
            p.transaction_reference or "",
            p.status.value if p.status else "",
            p.created_at.isoformat() if p.created_at else "",
        ])

    filename = f"payments_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# PAYMENTS PDF
# ============================================================
def export_payments_pdf():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    ok, err = _require_reportlab()
    if not ok:
        return err

    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import inch

    filters = _parse_filters()
    query = Payment.query
    for clause in _date_range_clauses(Payment, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)

    payments = query.order_by(Payment.created_at.desc()).all()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(letter),
        leftMargin=0.4 * inch,
        rightMargin=0.4 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph("SIX3ZERO LMS — Payments Report", styles["Title"]),
        Paragraph(
            f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | "
            f"Count: {len(payments)}",
            styles["Normal"],
        ),
        Spacer(1, 0.2 * inch),
    ]

    headers = ["ID", "Loan", "Borrower", "Amount", "Method", "Reference", "Status", "Date"]
    data = [headers]
    for p in payments:
        loan = p.loan
        b = loan.borrower if loan else None
        data.append([
            str(p.id),
            str(p.loan_id),
            f"{b.name if b else ''} ({b.email if b else ''})"[:28],
            f"PHP {float(p.amount):,.2f}",
            p.method or "",
            p.transaction_reference or "",
            (p.status.value if p.status else "").upper(),
            p.created_at.strftime("%Y-%m-%d %H:%M") if p.created_at else "",
        ])

    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#fee2e2")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#7f1d1d")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f3d1d1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7f7")]),
        ("ALIGN", (3, 1), (3, -1), "RIGHT"),
    ]))
    story.append(table)
    doc.build(story)
    buffer.seek(0)

    filename = f"payments_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    return Response(
        buffer.getvalue(),
        mimetype="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )