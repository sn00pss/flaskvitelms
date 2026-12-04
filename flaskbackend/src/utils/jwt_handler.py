from flask_jwt_extended import JWTManager
from src.models.token_blacklist import TokenBlacklist
from src.models.user import User
from src.utils.response import error_response
import logging

logger = logging.getLogger(__name__)

def configure_jwt(jwt: JWTManager):
    """Configure JWT callbacks for blacklisting, errors, and claims."""

    @jwt.token_in_blocklist_loader
    def check_if_token_blacklisted(jwt_header, jwt_payload):
        """Deny access if JWT is blacklisted or invalid."""
        jti = jwt_payload.get('jti')
        if not jti:
            logger.warning("Missing JTI in token")
            return True
        return TokenBlacklist.is_jti_blacklisted(jti)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        """Handle expired JWTs."""
        jti = jwt_payload.get('jti', 'unknown')
        user_id = jwt_payload.get('sub', 'unknown')
        logger.warning(f"Expired token detected (User ID: {user_id}, JTI: {jti})")
        return error_response(
            "token_expired",
            "Token has expired",
            401,
            {}
        )

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        """Handle malformed or tampered JWTs."""
        logger.warning(f"Invalid token received: {str(error)}")
        return error_response(
            "invalid_token",
            "Invalid token",
            401,
            {}
        )

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        """Handle missing Authorization headers."""
        logger.warning("Missing token")
        return error_response(
            "authorization_required",
            "Missing authorization token",
            401,
            {}
        )

    @jwt.additional_claims_loader
    def add_claims_to_access_token(identity):
        """Add extra claims to the JWT access token."""
        user = User.query.get(identity)
        if not user:
            logger.warning(f"Invalid token generation attempt for User ID: {identity}")
            return {"error": "Invalid user"}
        return {
            "role": user.role,
            "email": user.email,
            "is_verified": user.is_verified
        }