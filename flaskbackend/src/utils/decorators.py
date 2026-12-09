"""Custom Flask decorators for role-based access and input validation."""
from functools import wraps
from flask import request
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from src.utils.response import error_response
import logging

logger = logging.getLogger(__name__)


def role_required(*roles):
    """
    Restrict access to specific roles.

    Reads the 'role' claim from the JWT — so make sure tokens are issued
    with `additional_claims={'role': user.role}` in auth_controller.login().

    Works regardless of decorator order — verify_jwt_in_request() is called
    internally, so this can wrap @jwt_required() or be wrapped by it.
    """
    def wrapper(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            role = claims.get("role")
            if role not in roles:
                logger.warning(
                    f"Unauthorized access (Role: {role}) at {request.path}"
                )
                return error_response(
                    "insufficient_permissions",
                    "Insufficient permissions",
                    403,
                )
            return f(*args, **kwargs)
        return decorated_function
    return wrapper


def admin_required(f):
    """Restrict access to admin role."""
    return role_required('admin')(f)


def staff_required(f):
    """Restrict access to admin or staff roles."""
    return role_required('admin', 'staff')(f)


def validate_json(required_fields, custom_validators=None):
    """
    Validate JSON request body.

    Args:
        required_fields: iterable of field names that must be present and non-empty
        custom_validators: optional dict of {field_name: callable(value) -> bool}
    """
    def wrapper(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return error_response("invalid_input", "Missing JSON in request", 400)
            data = request.get_json()
            if not data:
                return error_response("invalid_input", "Missing request body", 400)

            missing = [
                field for field in required_fields
                if field not in data
                or data[field] is None
                or (isinstance(data[field], str) and not data[field].strip())
            ]
            if missing:
                return error_response(
                    "missing_fields",
                    f"Missing required fields: {', '.join(missing)}",
                    400,
                )

            if custom_validators:
                for field, validator in custom_validators.items():
                    if field in data and not validator(data[field]):
                        return error_response(
                            "invalid_field",
                            f"Invalid value for field: {field}",
                            400,
                        )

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