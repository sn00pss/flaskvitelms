from flask import Blueprint, current_app
from src.utils.response import success_response

meta_bp = Blueprint('meta', __name__, url_prefix='/api')

@meta_bp.route('/meta', methods=['GET'])
def get_metadata():
    data = {
        'name': current_app.config.get('TITLE', 'Loan Management System'),
        'version': current_app.config.get('VERSION', '1.0.0'),
        'description': current_app.config.get('DESCRIPTION', 'Loan management and processing API'),
        'contact': current_app.config.get('CONTACT', {'email': 'support@loanapi.com'}),
        'license': current_app.config.get('LICENSE', 'Proprietary'),
        'environment': current_app.config.get('ENV', 'development')
    }
    return success_response(data=data, message="Metadata retrieved successfully")