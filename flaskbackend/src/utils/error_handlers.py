from flask import request
from werkzeug.exceptions import HTTPException
from src.utils.response import error_response
from flask_limiter.errors import RateLimitExceeded
import logging

logger = logging.getLogger(__name__)


def register_error_handlers(app):
    """
    Register Flask-level error handlers.

    ⚠️ JWT callbacks are registered separately in `jwt_handler.py` (via
    `configure_jwt`) — do NOT duplicate them here. Duplication causes
    callbacks to override each other silently, depending on call order.
    """

    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        logger.error(f"HTTP error: {error.code} - {error.description}", exc_info=True)
        return error_response(
            error.name.lower().replace(' ', '_'),
            error.description,
            error.code,
        )

    @app.errorhandler(RateLimitExceeded)
    def handle_rate_limit_exceeded(error):
        logger.warning(
            f"Rate limit exceeded at {request.path} ({request.method}) "
            f"- IP: {request.remote_addr}"
        )
        return error_response(
            "rate_limit_exceeded",
            "Too many requests",
            429,
            {"path": request.path},
        )

    @app.errorhandler(Exception)
    def handle_generic_exception(error):
        logger.error(
            f"Unexpected error at {request.path}: {str(error)}",
            exc_info=True,
        )
        return error_response(
            "internal_server_error",
            "An unexpected error occurred",
            500,
        )