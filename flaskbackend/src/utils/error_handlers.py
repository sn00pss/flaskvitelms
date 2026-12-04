from flask import jsonify, request
from werkzeug.exceptions import HTTPException
from src.utils.response import error_response
from flask_jwt_extended import JWTManager
from flask_limiter.errors import RateLimitExceeded
import logging

logger = logging.getLogger(__name__)

def register_error_handlers(app):
    """Register error handlers for the Flask application."""
    
    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        logger.error(f"HTTP error: {error.code} - {error.description}", exc_info=True)
        return error_response(
            error.name.lower().replace(' ', '_'),
            error.description,
            error.code
        )

    @app.errorhandler(RateLimitExceeded)
    def handle_rate_limit_exceeded(error):
        logger.warning(f"Rate limit exceeded at {request.path} ({request.method}) - IP: {request.remote_addr}", exc_info=True)
        return error_response(
            "rate_limit_exceeded",
            "Too many requests",
            429,
            {"path": request.path}
        )

    @app.errorhandler(Exception)
    def handle_generic_exception(error):
        logger.error(f"Unexpected error at {request.path}: {str(error)}", exc_info=True)
        return error_response(
            "internal_server_error",
            "An unexpected error occurred",
            500
        )

    # JWT error handlers
    jwt = app.extensions.get('flask-jwt-extended')
    if jwt:
        @jwt.unauthorized_loader
        def handle_unauthorized_loader(_err):
            logger.warning("Unauthorized access attempt", exc_info=True)
            return error_response(
                "missing_authorization",
                "Missing JWT token",
                401
            )

        @jwt.invalid_token_loader
        def handle_invalid_token_loader(_err):
            logger.warning("Invalid JWT token", exc_info=True)
            return error_response(
                "invalid_token",
                "Invalid JWT token",
                401
            )

        @jwt.expired_token_loader
        def handle_expired_token_loader(_err):
            logger.warning("Expired JWT token", exc_info=True)
            return error_response(
                "expired_token",
                "JWT token has expired",
                401
            )

        @jwt.revoked_token_loader
        def handle_revoked_token_loader(_err):
            logger.warning("Revoked JWT token", exc_info=True)
            return error_response(
                "revoked_token",
                "JWT token has been revoked",
                401
            )