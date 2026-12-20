# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\services\borrower_service.py
from datetime import datetime
from sqlalchemy import or_

from src.extensions import db
from src.models.borrower import Borrower
from src.models.loan import Loan
from src.models.number_sequence import NumberSequence


BORROWER_NUMBER_PREFIX = "BRW"


def generate_borrower_number() -> str:
    """BRW-{YYYY}-{0001} format; counter resets per year."""
    year = datetime.utcnow().year
    n = NumberSequence.next_number(BORROWER_NUMBER_PREFIX, year)
    return f"{BORROWER_NUMBER_PREFIX}-{year}-{n:04d}"


def preview_next_borrower_number() -> str:
    """Return what the next borrower_number WOULD be — without consuming the counter."""
    year = datetime.utcnow().year
    seq = NumberSequence.query.filter_by(prefix=BORROWER_NUMBER_PREFIX, year=year).first()
    next_n = (seq.last_number if seq else 0) + 1
    return f"{BORROWER_NUMBER_PREFIX}-{year}-{next_n:04d}"


def search_borrowers(query: str, page: int = 1, per_page: int = 20):
    """
    Basic search across name, borrower_number, mobile, email, address.
    Returns SQLAlchemy Pagination object.
    """
    q = (query or "").strip()
    query_obj = Borrower.query

    if q:
        like = f"%{q}%"
        query_obj = query_obj.filter(
            or_(
                Borrower.borrower_number.ilike(like),
                Borrower.first_name.ilike(like),
                Borrower.last_name.ilike(like),
                Borrower.business_name.ilike(like),
                Borrower.mobile.ilike(like),
                Borrower.email.ilike(like),
                Borrower.address.ilike(like),
            )
        )

    return query_obj.order_by(Borrower.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )


def get_last_loan_for_borrower(borrower_id: int):
    """Return the most recent Loan for a borrower, or None."""
    return (
        Loan.query
        .filter_by(borrower_id=borrower_id)
        .order_by(Loan.created_at.desc())
        .first()
    )


def can_apply_for_loan(borrower: Borrower):
    """Return (allowed, reason)."""
    if not borrower.is_active:
        return False, "Borrower is inactive"
    if borrower.is_restricted:
        return False, borrower.restriction_reason or "Borrower is restricted"
    return True, None