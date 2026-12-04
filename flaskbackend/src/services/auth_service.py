from src.models.token_blacklist import TokenBlacklist
from src.extensions import db
from src.utils.response import success_response, error_response
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

def blacklist_token(jti, token_type, user_id, expires_at):
    """Blacklist a single JWT token by its JTI, ensuring it hasn't already expired."""
    try:
        if datetime.utcnow() > expires_at:
            logger.info(f"Token with jti {jti} is already expired, skipping blacklist")
            return success_response(message="Token already expired")

        if TokenBlacklist.is_jti_blacklisted(jti):
            logger.info(f"Token with jti {jti} already blacklisted")
            return success_response(message="Token already blacklisted")

        blacklisted_token = TokenBlacklist(
            jti=jti,
            token_type=token_type,
            user_id=user_id,
            expires_at=expires_at,
            is_revoked=True
        )
        db.session.add(blacklisted_token)
        db.session.commit()
        logger.info(f"Token with jti {jti} blacklisted successfully")
        return success_response(message="Token blacklisted successfully")
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error blacklisting token: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to blacklist token", status=500)

def revoke_all_tokens(user_id):
    """Revoke all tokens for a user (e.g., on password change), using bulk update."""
    try:
        updated_rows = TokenBlacklist.query.filter_by(user_id=user_id).update({'is_revoked': True})
        db.session.commit()

        if updated_rows == 0:
            logger.info(f"No tokens found for user_id {user_id}")
            return success_response(message="No tokens to revoke")

        logger.info(f"All tokens revoked for user_id {user_id}")
        return success_response(message="All tokens revoked successfully")
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error revoking tokens for user_id {user_id}: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to revoke tokens", status=500)