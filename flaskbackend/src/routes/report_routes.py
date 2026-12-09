from flask import Blueprint
from flask_jwt_extended import jwt_required

from src.controllers.report_controller import get_loan_report

report_bp = Blueprint('report', __name__, url_prefix='/api/reports')


@report_bp.route('/loan/<int:loan_id>', methods=['GET'])
@jwt_required()
def get_loan_report_route(loan_id):
    return get_loan_report(loan_id)