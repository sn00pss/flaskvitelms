from src.models.token_blacklist import TokenBlacklist
from src.extensions import db
from src.utils.response import success_response, error_response
import logging
from datetime import datetime, timezone

logger = logging.getLogger(__name__)


def blacklist_token(jti, token_type, user_id, expires_at):
    """Blacklist a single JWT token by its JTI."""
    try:
        # Normalize expires_at to timezone-aware UTC
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        now = datetime.now(timezone.utc)

        if now > expires_at:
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
            is_revoked=True,
        )
        db.session.add(blacklisted_token)
        db.session.commit()
        logger.info(f"Token with jti {jti} blacklisted successfully")
        return success_response(message="Token blacklisted successfully")
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error blacklisting token: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to blacklist token", 500)


def revoke_all_tokens(user_id):
    """
    Revoke all tracked tokens for a user (e.g., on password change).

    ⚠️ This only updates rows that already exist in the blacklist.
    Active tokens that were never explicitly blacklisted remain valid
    until their natural expiry. To truly revoke all sessions, add a
    `token_version` column to User and bump it on password change.
    """
    try:
        updated_rows = (
            TokenBlacklist.query
            .filter_by(user_id=user_id)
            .update({'is_revoked': True}, synchronize_session=False)
        )
        db.session.commit()

        if updated_rows == 0:
            logger.info(f"No tracked tokens for user_id {user_id}")
            return success_response(message="No tokens to revoke")

        logger.info(f"Revoked {updated_rows} tracked tokens for user_id {user_id}")
        return success_response(message="All tracked tokens revoked successfully")
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error revoking tokens for user_id {user_id}: {str(e)}", exc_info=True)
        return error_response('server_error', "Failed to revoke tokens", 500)