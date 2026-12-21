# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\services\borrower_service.py
from datetime import datetime, timedelta
from sqlalchemy import and_, exists, or_
from sqlalchemy.orm import aliased

from src.extensions import db
from src.models.borrower import Borrower
from src.models.borrower_field import BorrowerFieldDefinition, BorrowerFieldValue
from src.models.loan import Loan
from src.models.number_sequence import NumberSequence
from src.enums import LoanStatus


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


def search_borrowers_advanced(
    q="", page=1, per_page=20,
    last_loan_status=None, restricted=None, active=None,
    created_from=None, created_to=None, has_loans=None,
    custom_filters=None,
):
    """
    Advanced search with all Phase 2 filters.
    Combines params with AND.
    """
    from sqlalchemy import exists, and_
    from src.models.loan import Loan
    from src.models.borrower_field import BorrowerFieldValue, BorrowerFieldDefinition
    from datetime import datetime

    query_obj = Borrower.query

    # Text search (same as before)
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

    # Restricted
    if restricted is not None and restricted != "":
        want = str(restricted).lower() == "true"
        query_obj = query_obj.filter(Borrower.is_restricted == want)

    # Active
    if active is not None and active != "":
        want = str(active).lower() == "true"
        query_obj = query_obj.filter(Borrower.is_active == want)

    # Created date range
    if created_from:
        try:
            from_dt = datetime.strptime(created_from, "%Y-%m-%d")
            query_obj = query_obj.filter(Borrower.created_at >= from_dt)
        except ValueError:
            pass
    if created_to:
        try:
            to_dt = datetime.strptime(created_to, "%Y-%m-%d").replace(hour=23, minute=59, second=59)
            query_obj = query_obj.filter(Borrower.created_at <= to_dt)
        except ValueError:
            pass

    # has_loans filter
    if has_loans is not None and has_loans != "":
        want = str(has_loans).lower() == "true"
        loan_exists = exists().where(Loan.borrower_id == Borrower.id)
        query_obj = query_obj.filter(loan_exists if want else ~loan_exists)

    # Last loan status — most recent loan has that status
    if last_loan_status:
        # Subquery: loan is the latest for the borrower (highest id or created_at)
        # and its status matches
        from sqlalchemy import func as sqlfunc
        latest_loan_subq = (
            db.session.query(
                Loan.borrower_id.label("bid"),
                sqlfunc.max(Loan.id).label("max_id"),
            )
            .group_by(Loan.borrower_id)
            .subquery()
        )
        query_obj = query_obj.join(
            latest_loan_subq,
            latest_loan_subq.c.bid == Borrower.id,
        ).join(
            Loan,
            Loan.id == latest_loan_subq.c.max_id,
        ).filter(Loan.status == last_loan_status)

    # Custom field filters (EAV lookup)
    if custom_filters:
        for key, val in custom_filters.items():
            if val is None or val == "":
                continue
            # exists subquery: borrower has a value for this field key matching val
            exists_q = (
                db.session.query(BorrowerFieldValue)
                .join(BorrowerFieldDefinition, BorrowerFieldValue.field_definition_id == BorrowerFieldDefinition.id)
                .filter(
                    BorrowerFieldValue.borrower_id == Borrower.id,
                    BorrowerFieldDefinition.key == key,
                    BorrowerFieldValue.value.ilike(f"%{val}%"),
                )
                .exists()
            )
            query_obj = query_obj.filter(exists_q)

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