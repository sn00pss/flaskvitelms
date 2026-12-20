# C:\Users\frban\Documents\SIX3ZERO-LMS\flaskbackend\src\models\number_sequence.py
from src.extensions import db
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class NumberSequence(db.Model):
    """
    Atomic counter per (prefix, year) for auto-generated numbers
    such as borrower_number = BRW-2026-0001.
    """
    __tablename__ = "number_sequences"

    id = db.Column(db.Integer, primary_key=True)
    prefix = db.Column(db.String(20), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    last_number = db.Column(db.Integer, nullable=False, default=0)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint("prefix", "year", name="uq_number_sequence_prefix_year"),
    )

    @classmethod
    def next_number(cls, prefix: str, year: int | None = None) -> int:
        """Return next integer for the (prefix, year) — creating the row if missing.
        Safe under concurrency thanks to the unique constraint + flush/commit at caller.
        """
        if year is None:
            year = datetime.utcnow().year

        seq = cls.query.filter_by(prefix=prefix, year=year).with_for_update().first()
        if seq is None:
            seq = cls(prefix=prefix, year=year, last_number=0)
            db.session.add(seq)
            db.session.flush()  # ensures unique constraint check

        seq.last_number += 1
        db.session.flush()
        return seq.last_number

    def __repr__(self):
        return f"<NumberSequence {self.prefix}-{self.year} last={self.last_number}>"