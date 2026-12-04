"""Custom Flask decorators for role-based access and input validation."""
from functools import wraps
from flask import request
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from src.models.user import User
from src.utils.response import error_response
from src.utils.validators import validate_loan_amount
import logging

logger = logging.getLogger(__name__)

def role_required(*roles):
    """Restrict access to specific roles."""
    def wrapper(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            try:
                verify_jwt_in_request()
                user_id = get_jwt_identity()
                if not user_id:
                    logger.warning(f"Missing JWT identity at {request.path}")
                    return error_response("authentication_required", "Authentication required", 401)
                user = User.query.get(user_id)
                if not user:
                    logger.warning(f"User {user_id} not found at {request.path}")
                    return error_response("user_not_found", "User not found", 404)
                if not hasattr(user, 'role') or user.role not in roles:
                    logger.warning(f"Unauthorized access by {getattr(user, 'email', 'unknown')} (Role: {getattr(user, 'role', 'none')}) at {request.path}")
                    return error_response("insufficient_permissions", "Insufficient permissions", 403)
                return f(*args, **kwargs)
            except Exception as e:
                logger.error(f"Role check failed: {str(e)}", exc_info=True)
                return error_response("role_check_failed", "Role check failed", 500)
        return decorated_function
    return wrapper

def admin_required(f):
    """Restrict access to admin role."""
    return role_required('admin')(f)

def staff_required(f):
    """Restrict access to admin or staff roles."""
    return role_required('admin', 'staff')(f)

def validate_json(required_fields):
    """Validate JSON request body."""
    def wrapper(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return error_response("invalid_input", "Missing JSON in request", 400)
            data = request.get_json()
            if not data:
                return error_response("invalid_input", "Missing request body", 400)
            # Only treat None or empty string as missing, not 0 or False
            missing = [field for field in required_fields if field not in data or data[field] is None or (isinstance(data[field], str) and not data[field].strip())]
            if missing:
                return error_response("missing_fields", f"Missing required fields: {', '.join(missing)}", 400)
            if 'amount' in data and not validate_loan_amount(data['amount']):
                return error_response("invalid_amount", "Loan amount must be between 1000 and 100000", 400)
            return f(*args, **kwargs)
        return decorated_function
    return wrapper

def validate_query_params(params_config):
    """Validate query parameters against schema."""
    def wrapper(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            validated_params = getattr(request, 'validated_params', {})
            errors = []
            for param, schema in params_config.items():
                value = request.args.get(param, schema.get('default'))
                if value is None and schema.get('required', False):
                    errors.append(f"Missing required parameter: {param}")
                    continue
                try:
                    if value is not None:
                        if schema['type'] == int:
                            value = int(value)
                            if 'min' in schema and value < schema['min']:
                                errors.append(f"{param} must be at least {schema['min']}")
                        elif schema['type'] == bool:
                            value = str(value).lower() in ('true', '1', 'yes')
                        validated_params[param] = value
                except (ValueError, TypeError):
                    errors.append(f"Invalid type for {param}: expected {schema['type'].__name__}")
            if errors:
                return error_response("invalid_query_params", "; ".join(errors), 400)
            request.validated_params = validated_params
            return f(*args, **kwargs)
        return decorated_function
    return wrapper