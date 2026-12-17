"""Audit log service — write entries to the audit_logs table."""
from src.models.audit_log import AuditLog
from src.extensions import db
import json
import logging

logger = logging.getLogger(__name__)


def log_action(user_id, action, details=None):
    """
    Record an audit log entry.

    Never raises — audit failures should never break the main request.

    Args:
        user_id: int | None — who performed the action
        action: str — short action code like "loan_approved"
        details: dict | None — optional structured data (JSON-encoded)
    """
    try:
        log = AuditLog(
            user_id=int(user_id) if user_id is not None else None,
            action=action,
            details=json.dumps(details) if details else None,
        )
        db.session.add(log)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logger.error(f"Failed to write audit log for action '{action}': {e}", exc_info=True)