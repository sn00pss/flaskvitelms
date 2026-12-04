from flask import jsonify, make_response
from datetime import datetime, timezone
import logging
import json

logger = logging.getLogger(__name__)

def success_response(data=None, message="Request successful", status=200):
    """Generate a success response."""
    try:
        # Defensive: try to serialize data to ensure it's JSON-serializable
        if data is not None:
            json.dumps(data)
        if not isinstance(message, str):
            raise ValueError("Message must be a string")
        
        response_data = {
            "status": "success",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "message": message,
            "data": data or {}
        }
        logger.debug(f"Success response: message={message}")
        return make_response(jsonify(response_data), status)
    except Exception as e:
        logger.error(f"Error generating success response: {str(e)}", exc_info=True)
        return error_response("response_error", f"Failed to generate response: {str(e)}", 500)

def error_response(code, message, status=500, error=None):
    """Generate an error response."""
    try:
        if not isinstance(code, str) or not isinstance(message, str):
            raise ValueError("Code and message must be strings")
        if error is not None and not isinstance(error, dict):
            raise ValueError("Error must be a dictionary")
        
        response_data = {
            "status": "error",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "message": message,
            "data": {"error": error or {"code": code}}
        }
        logger.warning(f"Error response: code={code}, message={message}")
        return make_response(jsonify(response_data), status)
    except Exception as e:
        logger.error(f"Error generating error response: {str(e)}", exc_info=True)
        return make_response(jsonify({
            "status": "error",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "message": "Internal server error",
            "data": {"error": {"code": "internal_error"}}
        }), 500)