from flask import request
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import logging

logger = logging.getLogger(__name__)

def configure_limiter(limiter: Limiter, app):
    """Configure Flask-Limiter with dynamic rate limits."""
    env = app.config.get('ENVIRONMENT', 'development')
    global_limit = "1000/day;200/hour;30/minute" if env == 'production' else "2000/day;400/hour;60/minute"

    limiter.init_app(app)
    
    @limiter.limit(global_limit)
    def default_limit():
        """Apply default rate limit to all routes."""
        pass

    # Exempt specific endpoints
    exempt_endpoints = ['static', 'meta.health', 'meta.ready']
    for endpoint in exempt_endpoints:
        view_func = app.view_functions.get(endpoint)
        if view_func:
            limiter.exempt(view_func)
            logger.debug(f"Exempted endpoint from rate limiting: {endpoint}")
        else:
            logger.debug(f"Endpoint not found for exemption: {endpoint}")

    @limiter.request_filter
    def exempt_internal_requests():
        """Exempt internal monitoring requests."""
        return request.remote_addr in app.config.get('INTERNAL_IPS', [])