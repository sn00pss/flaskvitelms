import hmac
import hashlib
import os
import logging
from flask import Request

logger = logging.getLogger(__name__)


def verify_webhook_signature(request: Request) -> bool:
    """
    Verify that the webhook request was sent by your payment provider.

    Currently uses HMAC-SHA256 over the raw body with a shared secret.
    Adjust the header name and algorithm to match your provider:
      - Stripe:    "Stripe-Signature" (special format with timestamp)
      - PayMongo:  "Paymongo-Signature"
      - Generic:   "X-Webhook-Signature"

    Set PAYMENT_WEBHOOK_SECRET in .env for local dev.
    """
    secret = os.getenv("PAYMENT_WEBHOOK_SECRET")
    if not secret:
        logger.error("PAYMENT_WEBHOOK_SECRET not set — rejecting webhook")
        return False

    signature_header = request.headers.get("X-Webhook-Signature", "")
    if not signature_header:
        return False

    raw_body = request.get_data() or b""
    expected = hmac.new(
        secret.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()

    return hmac.compare_digest(expected, signature_header)