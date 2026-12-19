# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\routes\report_routes.py
from flask import Blueprint
from flask_jwt_extended import jwt_required

from src.controllers.report_controller import (
    get_loan_report,
    export_loans_csv,
    export_loans_pdf,
    export_payments_csv,
    export_payments_pdf,
    export_loans_xlsx,
    export_payments_xlsx,
    export_audit_log_csv,
    export_loan_detail_pdf,
)

report_bp = Blueprint("report", __name__, url_prefix="/api/reports")


@report_bp.route("/loan/<int:loan_id>", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_loan_report_route(loan_id):
    return get_loan_report(loan_id)


@report_bp.route("/loans.csv", methods=["GET"], strict_slashes=False)
@jwt_required()
def loans_csv_route():
    return export_loans_csv()


@report_bp.route("/loans.pdf", methods=["GET"], strict_slashes=False)
@jwt_required()
def loans_pdf_route():
    return export_loans_pdf()


@report_bp.route("/loans.xlsx", methods=["GET"], strict_slashes=False)
@jwt_required()
def loans_xlsx_route():
    return export_loans_xlsx()


@report_bp.route("/payments.csv", methods=["GET"], strict_slashes=False)
@jwt_required()
def payments_csv_route():
    return export_payments_csv()


@report_bp.route("/payments.pdf", methods=["GET"], strict_slashes=False)
@jwt_required()
def payments_pdf_route():
    return export_payments_pdf()


@report_bp.route("/payments.xlsx", methods=["GET"], strict_slashes=False)
@jwt_required()
def payments_xlsx_route():
    return export_payments_xlsx()


@report_bp.route("/audit-log.csv", methods=["GET"], strict_slashes=False)
@jwt_required()
def audit_log_csv_route():
    return export_audit_log_csv()


@report_bp.route("/loan/<int:loan_id>.pdf", methods=["GET"], strict_slashes=False)
@jwt_required()
def loan_detail_pdf_route(loan_id):
    return export_loan_detail_pdf(loan_id)