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
# Existing loan report (JSON)
# ============================================================
def get_loan_report(loan_id):
    """Generate a loan report. Enforces ownership unless admin."""
    from src.services.loan_service import _user_can_access_loan

    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    if not _user_can_access_loan(loan, current_user_id, is_admin):
        return error_response("forbidden", "You do not have access to this loan", 403)

    payments = loan.payments.all()
    total_paid = sum(
        float(p.amount) for p in payments
        if p.status == PaymentStatus.COMPLETED
    )

    b = loan.borrower
    report = {
        "loan_id": loan.id,
        "borrower_id": loan.borrower_id,
        "borrower_number": b.borrower_number if b else None,
        "borrower_display_name": b.display_name if b else None,
        "amount": float(loan.amount),
        "interest_rate": float(loan.interest_rate),
        "term_months": loan.term_months,
        "status": loan.status.value if loan.status else None,
        "total_interest": loan.get_total_interest(),
        "total_owed": loan.get_total_owed(),
        "total_paid": float(total_paid),
        "remaining_balance": loan.get_remaining_balance(),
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
        "action": q.get("action"),
        "user_id": q.get("user_id"),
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


def _require_openpyxl():
    try:
        import openpyxl  # noqa: F401
        from openpyxl.styles import Font, PatternFill, Alignment
        from openpyxl.utils import get_column_letter
        return True, None
    except ImportError:
        return False, error_response(
            "server_error",
            "XLSX export requires openpyxl. Add `openpyxl` to requirements.txt.",
            500,
        )


def _autosize_columns(ws, min_width=8, max_width=40):
    from openpyxl.utils import get_column_letter
    for col in ws.columns:
        letter = get_column_letter(col[0].column)
        longest = max((len(str(c.value or "")) for c in col), default=0)
        ws.column_dimensions[letter].width = min(max(longest + 2, min_width), max_width)


def _borrower_label(b):
    """Safe display string for a borrower (Borrower model or None)."""
    if not b:
        return ""
    name = getattr(b, "display_name", None) or getattr(b, "business_name", None) or ""
    email = getattr(b, "email", None) or ""
    return f"{name} ({email})".strip() if email else name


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
        "Loan ID", "Borrower ID", "Borrower Number", "Borrower Name", "Borrower Email",
        "Amount", "Interest Rate (%)", "Term (months)", "Status", "Purpose",
        "Total Interest", "Total Owed", "Total Paid", "Remaining Balance",
        "Created At",
    ])

    for loan in loans:
        borrower = loan.borrower
        writer.writerow([
            loan.id,
            loan.borrower_id,
            borrower.borrower_number if borrower else "",
            borrower.display_name if borrower else "",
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
        "ID", "Borrower #", "Borrower", "Amount", "Rate", "Term", "Status",
        "Total Paid", "Remaining", "Created",
    ]
    data = [headers]
    for l in loans:
        b = l.borrower
        data.append([
            str(l.id),
            (b.borrower_number if b else "")[:14],
            _borrower_label(b)[:30],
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
        ("FONTSIZE", (0, 0), (-1, -1), 7),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f3d1d1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7f7")]),
        ("ALIGN", (3, 1), (-1, -1), "RIGHT"),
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
        "Payment ID", "Loan ID", "Borrower Number", "Borrower", "Amount",
        "Method", "Reference", "Status", "Created At",
    ])

    for p in payments:
        loan = p.loan
        borrower = loan.borrower if loan else None
        writer.writerow([
            p.id,
            p.loan_id,
            borrower.borrower_number if borrower else "",
            _borrower_label(borrower),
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
            _borrower_label(b)[:28],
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


# ============================================================
# LOANS XLSX
# ============================================================
def export_loans_xlsx():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    ok, err = _require_openpyxl()
    if not ok:
        return err

    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment

    filters = _parse_filters()
    query = Loan.query
    for clause in _date_range_clauses(Loan, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)
    if filters["status"] and filters["status"] in {s.value for s in LoanStatus}:
        query = query.filter(Loan.status == LoanStatus(filters["status"]))

    loans = query.order_by(Loan.created_at.desc()).all()

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Loans"

    headers = [
        "Loan ID", "Borrower ID", "Borrower Number", "Borrower Name", "Borrower Email",
        "Amount", "Interest Rate (%)", "Term (months)", "Status", "Purpose",
        "Total Interest", "Total Owed", "Total Paid", "Remaining Balance",
        "Created At",
    ]
    ws.append(headers)
    ws.freeze_panes = "A2"

    header_fill = PatternFill("solid", fgColor="FEE2E2")
    header_font = Font(bold=True, color="7F1D1D")
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")

    for loan in loans:
        b = loan.borrower
        ws.append([
            loan.id,
            loan.borrower_id,
            b.borrower_number if b else "",
            b.display_name if b else "",
            b.email if b else "",
            float(loan.amount),
            float(loan.interest_rate),
            loan.term_months,
            (loan.status.value if loan.status else "").upper(),
            loan.purpose or "",
            float(loan.get_total_interest()),
            float(loan.get_total_owed()),
            float(loan.get_total_paid()),
            float(loan.get_remaining_balance()),
            loan.created_at.strftime("%Y-%m-%d %H:%M") if loan.created_at else "",
        ])

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row):
        row[5].number_format = '#,##0.00'   # Amount
        row[6].number_format = '0.00'       # Interest Rate (%)
        row[10].number_format = '#,##0.00'  # Total Interest
        row[11].number_format = '#,##0.00'  # Total Owed
        row[12].number_format = '#,##0.00'  # Total Paid
        row[13].number_format = '#,##0.00'  # Remaining

    _autosize_columns(ws)

    # --- Summary sheet ---
    ws_sum = wb.create_sheet("Summary")
    ws_sum.append(["Metric", "Value"])
    ws_sum.append(["Total Loans", len(loans)])
    ws_sum.append(["Total Principal", sum(float(l.amount) for l in loans)])
    ws_sum.append(["Total Interest", sum(l.get_total_interest() for l in loans)])
    ws_sum.append(["Total Owed", sum(l.get_total_owed() for l in loans)])
    ws_sum.append(["Total Paid", sum(l.get_total_paid() for l in loans)])
    ws_sum.append(["Total Outstanding", sum(l.get_remaining_balance() for l in loans)])

    for cell in ws_sum[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")

    for row in ws_sum.iter_rows(min_row=2, max_row=ws_sum.max_row):
        if row[0].value not in ("Total Loans",):
            row[1].number_format = '#,##0.00'

    _autosize_columns(ws_sum)
    wb.active = 0

    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    filename = f"loans_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    return Response(
        buffer.getvalue(),
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# PAYMENTS XLSX
# ============================================================
def export_payments_xlsx():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    ok, err = _require_openpyxl()
    if not ok:
        return err

    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment

    filters = _parse_filters()
    query = Payment.query
    for clause in _date_range_clauses(Payment, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)

    payments = query.order_by(Payment.created_at.desc()).all()

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Payments"

    headers = ["Payment ID", "Loan ID", "Borrower Number", "Borrower Name", "Borrower Email",
               "Amount", "Method", "Reference", "Status", "Created At"]
    ws.append(headers)
    ws.freeze_panes = "A2"

    header_fill = PatternFill("solid", fgColor="FEE2E2")
    header_font = Font(bold=True, color="7F1D1D")
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")

    for p in payments:
        loan = p.loan
        b = loan.borrower if loan else None
        ws.append([
            p.id,
            p.loan_id,
            b.borrower_number if b else "",
            b.display_name if b else "",
            b.email if b else "",
            float(p.amount),
            p.method or "",
            p.transaction_reference or "",
            (p.status.value if p.status else "").upper(),
            p.created_at.strftime("%Y-%m-%d %H:%M") if p.created_at else "",
        ])

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row):
        row[5].number_format = '#,##0.00'  # Amount

    _autosize_columns(ws)

    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    filename = f"payments_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    return Response(
        buffer.getvalue(),
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# AUDIT LOG CSV
# ============================================================
def export_audit_log_csv():
    if not _is_admin():
        return error_response("forbidden", "Admin access required", 403)

    from src.models.audit_log import AuditLog
    from src.models.user import User

    filters = _parse_filters()
    query = AuditLog.query
    for clause in _date_range_clauses(AuditLog, filters["start_date"], filters["end_date"]):
        query = query.filter(clause)

    if filters["action"]:
        query = query.filter(AuditLog.action == filters["action"])
    if filters["user_id"]:
        try:
            query = query.filter(AuditLog.user_id == int(filters["user_id"]))
        except (TypeError, ValueError):
            pass

    logs = query.order_by(AuditLog.created_at.desc()).all()

    user_ids = {log.user_id for log in logs if log.user_id}
    users_by_id = {}
    if user_ids:
        users = User.query.filter(User.id.in_(list(user_ids))).all()
        users_by_id = {u.id: u for u in users}

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Audit ID", "User ID", "User Email", "User Name",
        "Action", "Details", "Created At",
    ])

    for log in logs:
        user = users_by_id.get(log.user_id) if log.user_id else None
        writer.writerow([
            log.id,
            log.user_id if log.user_id else "",
            user.email if user else "",
            user.name if user else "",
            log.action if log.action else "",
            log.details if log.details else "",
            log.created_at.isoformat() if log.created_at else "",
        ])

    filename = f"audit_log_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ============================================================
# PER-LOAN FULL REPORT PDF (schedule + payments)
# ============================================================
def export_loan_detail_pdf(loan_id):
    """Single-loan PDF: loan header + schedule + payment history."""
    from src.services.loan_service import _user_can_access_loan

    current_user_id = get_jwt_identity()
    claims = get_jwt() or {}
    is_admin = claims.get("role") == "admin"

    loan = db.session.get(Loan, loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)
    if not _user_can_access_loan(loan, current_user_id, is_admin):
        return error_response("forbidden", "You do not have access to this loan", 403)

    ok, err = _require_reportlab()
    if not ok:
        return err

    from reportlab.lib.pagesizes import letter
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import inch

    from src.services.loan_service import generate_amortization_schedule
    schedule = generate_amortization_schedule(loan)
    payments = loan.payments.all()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        leftMargin=0.6 * inch, rightMargin=0.6 * inch,
        topMargin=0.6 * inch, bottomMargin=0.6 * inch,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph(f"SIX3ZERO LMS — Loan #{loan.id} Report", styles["Title"]),
        Paragraph(
            f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            styles["Normal"],
        ),
        Spacer(1, 0.2 * inch),
    ]

    b = loan.borrower
    summary = [
        ["Borrower #:", b.borrower_number if b else "—"],
        ["Borrower:", _borrower_label(b)],
        ["Principal:", f"PHP {float(loan.amount):,.2f}"],
        ["Interest Rate:", f"{float(loan.interest_rate):.2f}%"],
        ["Term:", f"{loan.term_months} months"],
        ["Status:", (loan.status.value if loan.status else "").upper()],
        ["Total Interest:", f"PHP {loan.get_total_interest():,.2f}"],
        ["Total Owed:", f"PHP {loan.get_total_owed():,.2f}"],
        ["Total Paid:", f"PHP {loan.get_total_paid():,.2f}"],
        ["Remaining:", f"PHP {loan.get_remaining_balance():,.2f}"],
    ]
    t = Table(summary, colWidths=[1.6 * inch, 4 * inch])
    t.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(t)
    story.append(Spacer(1, 0.3 * inch))

    story.append(Paragraph("Repayment Schedule", styles["Heading2"]))
    sched_data = [["#", "Due Date", "Payment", "Principal", "Interest", "Balance"]]
    for row in schedule:
        sched_data.append([
            row["month"], row["due_date"],
            f"PHP {row['payment']:,.2f}",
            f"PHP {row['principal']:,.2f}",
            f"PHP {row['interest']:,.2f}",
            f"PHP {row['balance']:,.2f}",
        ])
    s = Table(sched_data, repeatRows=1)
    s.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#fee2e2")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#7f1d1d")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f3d1d1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7f7")]),
        ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
    ]))
    story.append(s)
    story.append(Spacer(1, 0.3 * inch))

    story.append(Paragraph("Payment History", styles["Heading2"]))
    if not payments:
        story.append(Paragraph("No payments recorded yet.", styles["Normal"]))
    else:
        pay_data = [["ID", "Date", "Amount", "Method", "Reference", "Status"]]
        for p in payments:
            pay_data.append([
                p.id,
                p.created_at.strftime("%Y-%m-%d %H:%M") if p.created_at else "",
                f"PHP {float(p.amount):,.2f}",
                p.method or "",
                p.transaction_reference or "",
                (p.status.value if p.status else "").upper(),
            ])
        pt = Table(pay_data, repeatRows=1)
        pt.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#fee2e2")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#7f1d1d")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#f3d1d1")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fff7f7")]),
        ]))
        story.append(pt)

    doc.build(story)
    buffer.seek(0)

    filename = f"loan_{loan.id}_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    return Response(
        buffer.getvalue(),
        mimetype="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )