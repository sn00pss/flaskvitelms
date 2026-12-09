from flask import Blueprint, current_app
from src import APIConfig
from src.utils.response import success_response

meta_bp = Blueprint('meta', __name__, url_prefix='/api')


@meta_bp.route('/meta', methods=['GET'])
def get_metadata():
    data = {
        'name': APIConfig.TITLE,
        'version': APIConfig.VERSION,
        'description': APIConfig.DESCRIPTION,
        'contact': APIConfig.CONTACT,
        'license': APIConfig.LICENSE,
        'environment': current_app.config.get('ENVIRONMENT', 'development'),
    }
    return success_response(data=data, message="Metadata retrieved successfully")


@meta_bp.route('/health', methods=['GET'])
def health_check():
    """Lightweight health check for monitoring / load balancers."""
    return success_response(
        data={'status': 'ok'},
        message="Service is healthy",
    )