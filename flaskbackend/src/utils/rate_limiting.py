from flask import request
from flask_limiter import Limiter
import logging

logger = logging.getLogger(__name__)


def configure_limiter(limiter: Limiter, app):
    """
    Configure Flask-Limiter with environment-specific rate limits.

    ⚠️ Must be called AFTER register_routes(app) — endpoint exemptions
    look up view functions by name, which only exist after blueprints
    are registered.

    ⚠️ Do NOT call limiter.init_app(app) here — do that in app.py.
    This function only sets config values and endpoint exemptions.
    """
    env = app.config.get('ENVIRONMENT', 'development')
    global_limit = (
        "1000/day;200/hour;30/minute"
        if env == 'production'
        else "2000/day;400/hour;60/minute"
    )

    app.config['RATELIMIT_DEFAULT'] = global_limit
    logger.info(f"Rate limiting: {env} mode -> {global_limit}")

    exempt_endpoints = [
        'static',
        'meta.health_check',
        'meta.get_metadata',
    ]
    for endpoint in exempt_endpoints:
        view_func = app.view_functions.get(endpoint)
        if view_func:
            limiter.exempt(view_func)
            logger.debug(f"Exempted from rate limiting: {endpoint}")
        else:
            logger.warning(
                f"Endpoint not found for exemption: {endpoint} "
                f"(register_routes must run before configure_limiter)"
            )

    # ✅ CRITICAL FIX: CORS preflight OPTIONS requests must NOT be rate-limited.
    # Browsers send OPTIONS before every authenticated request. If the preflight
    # gets 429, the real GET/POST never fires — the endpoint appears dead.
    @limiter.request_filter
    def exempt_options_preflight():
        """CORS preflight must NEVER count against the rate limit."""
        return request.method == "OPTIONS"

    # Exempt internal monitoring requests (health checks from LB, etc.)
    @limiter.request_filter
    def exempt_internal_requests():
        return request.remote_addr in app.config.get('INTERNAL_IPS', [])