from flask_jwt_extended import JWTManager
from src.extensions import db
from src.models.token_blacklist import TokenBlacklist
from src.models.user import User
from src.utils.response import error_response
import logging

logger = logging.getLogger(__name__)


def configure_jwt(jwt: JWTManager):
    """
    Register all JWT callbacks.

    This is the SINGLE source of truth for JWT error/claims/blocklist
    callbacks. Do NOT register JWT callbacks in error_handlers.py — the
    two would override each other non-deterministically.

    Call this AFTER jwt.init_app(app) in create_app().
    """

    @jwt.token_in_blocklist_loader
    def check_if_token_blacklisted(jwt_header, jwt_payload):
        """Reject tokens whose jti has been blacklisted (via logout)."""
        jti = jwt_payload.get("jti")
        if not jti:
            logger.warning("Token missing JTI claim — rejecting")
            return True
        return TokenBlacklist.is_jti_blacklisted(jti)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        jti = jwt_payload.get("jti", "unknown")
        user_id = jwt_payload.get("sub", "unknown")
        logger.warning(f"Expired token (User ID: {user_id}, JTI: {jti})")
        return error_response("token_expired", "Token has expired", 401)

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        logger.warning(f"Invalid token: {error}")
        return error_response("invalid_token", "Invalid token", 401)

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        logger.warning("Missing token")
        return error_response(
            "authorization_required", "Missing authorization token", 401
        )

    @jwt.revoked_token_loader
    def revoked_token_callback(jwt_header, jwt_payload):
        logger.warning(
            f"Revoked token for user {jwt_payload.get('sub', 'unknown')}"
        )
        return error_response("revoked_token", "Token has been revoked", 401)

    @jwt.additional_claims_loader
    def add_claims_to_access_token(identity):
        """
        Add role/email/is_verified to every access token.
        Used by @admin_required and other role checks.
        """
        user = db.session.get(User, int(identity))
        if not user:
            raise ValueError(f"Cannot issue token for non-existent user {identity}")
        return {
            "role": user.role,
            "email": user.email,
            "is_verified": user.is_verified,
        }