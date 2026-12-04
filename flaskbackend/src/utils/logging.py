import os
import logging

def setup_logging(log_path):
    """Configure logging with specified log file."""
    os.makedirs(os.path.dirname(log_path), exist_ok=True)
    logger = logging.getLogger(__name__)
    # Only add handlers if they haven't already been added
    if not logger.handlers:
        file_handler = logging.FileHandler(log_path)
        stream_handler = logging.StreamHandler()
        formatter = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
        file_handler.setFormatter(formatter)
        stream_handler.setFormatter(formatter)
        logger.addHandler(file_handler)
        logger.addHandler(stream_handler)
        logger.setLevel(logging.DEBUG)
    return logger