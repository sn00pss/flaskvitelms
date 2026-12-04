import re
from datetime import datetime
from decimal import Decimal, InvalidOperation
import logging

logger = logging.getLogger(__name__)

def validate_email(email):
    """Validate email format per RFC 5322."""
    if not email:
        logger.warning("Email is None or empty")
        return False
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    is_valid = bool(re.fullmatch(pattern, email))
    if not is_valid:
        logger.warning(f"Invalid email format: {email}")
    return is_valid

def validate_password(password):
    """Validate password: 8+ chars, uppercase, lowercase, digit (special char optional)."""
    if not password:
        logger.warning("Password is None or empty")
        return False
    pattern = r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$'
    is_valid = bool(re.fullmatch(pattern, password))
    if not is_valid:
        logger.warning(f"Invalid password format: {password}")
    return is_valid

def validate_loan_amount(amount, min_amount=1000, max_amount=100000):
    """Validate loan amount (1000–100000)."""
    try:
        if amount is None:
            logger.warning("Loan amount is None")
            return False
        amount_dec = Decimal(str(amount))
        is_valid = min_amount <= amount_dec <= max_amount
        if not is_valid:
            logger.warning(f"Invalid loan amount: {amount}")
        return is_valid
    except (InvalidOperation, TypeError, ValueError) as e:
        logger.warning(f"Invalid loan amount: {amount}", exc_info=True)
        return False

def validate_payment_amount(amount, min_amount=10):
    """Validate payment amount (≥10)."""
    try:
        if amount is None:
            logger.warning("Payment amount is None")
            return False
        amount_dec = Decimal(str(amount))
        is_valid = amount_dec >= Decimal(str(min_amount))
        if not is_valid:
            logger.warning(f"Invalid payment amount: {amount}")
        return is_valid
    except (InvalidOperation, TypeError, ValueError) as e:
        logger.warning(f"Invalid payment amount: {amount}", exc_info=True)
        return False

def validate_date(date_str, future_dates=False, past_dates=False):
    """Validate date in YYYY-MM-DD format."""
    try:
        if not date_str:
            logger.warning("Date string is None or empty")
            return False
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
        now = datetime.now().date()
        is_valid = True
        if future_dates and date <= now:
            is_valid = False
        if past_dates and date >= now:
            is_valid = False
        if not is_valid:
            logger.warning(f"Invalid date: {date_str} (future={future_dates}, past={past_dates})")
        return is_valid
    except (ValueError, TypeError) as e:
        logger.warning(f"Invalid date format: {date_str}", exc_info=True)
        return False

def validate_term(term_months, min_term=1, max_term=60):
    """Validate loan term (1–60 months)."""
    try:
        if term_months is None:
            logger.warning("Term months is None")
            return False
        term = int(term_months)
        is_valid = min_term <= term <= max_term
        if not is_valid:
            logger.warning(f"Invalid term: {term_months}")
        return is_valid
    except (ValueError, TypeError) as e:
        logger.warning(f"Invalid term format: {term_months}", exc_info=True)
        return False

def validate_name(name):
    """Validate name: 2–50 chars, letters, spaces, hyphens, periods (no consecutive separators)."""
    if not name:
        logger.warning("Name is None or empty")
        return False
    pattern = r'^[A-Za-z]+(?:[ .-][A-Za-z]+)*$'
    is_valid = bool(name and 2 <= len(name.strip()) <= 50 and re.fullmatch(pattern, name))
    if not is_valid:
        logger.warning(f"Invalid name format: {name}")
    return is_valid

def validate_purpose(purpose):
    """Validate loan purpose: 1–255 chars."""
    is_valid = bool(purpose and isinstance(purpose, str) and 1 <= len(purpose.strip()) <= 255)
    if not is_valid:
        logger.warning(f"Invalid purpose: {purpose}")
    return is_valid