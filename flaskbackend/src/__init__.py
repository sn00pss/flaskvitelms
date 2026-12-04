"""
This module contains core application metadata and configuration classes.
"""

__version__ = "1.0.0"
__all__ = ["APIConfig"]

class APIConfig:
    """
    Centralized API Configuration and Metadata.
    """
    TITLE = "Loan Management System API"
    VERSION = "1.0.0"
    DESCRIPTION = (
        "A comprehensive REST API for a Loan Management System (LMS). "
        "It handles user authentication, loan applications, payment processing, "
        "and provides analytics."
    )
    CONTACT = {
        "name": "API Support",
        "email": "support@six3zero.com",
        "url": "https://www.six3zero.com/support",
    }
    LICENSE = {
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    }
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100