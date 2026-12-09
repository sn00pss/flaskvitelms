from enum import Enum


class UserRole(str, Enum):
    """User roles in the system."""
    ADMIN = "admin"
    STAFF = "staff"
    USER = "user"
    LENDER = "lender"
    BORROWER = "borrower"

    def __str__(self):
        return self.value


class LoanStatus(str, Enum):
    """Loan lifecycle status values."""
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    ACTIVE = "active"
    PAID = "paid"
    DEFAULTED = "defaulted"
    CLOSED = "closed"

    def __str__(self):
        return self.value


class PaymentStatus(str, Enum):
    """Payment status values."""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"
    CANCELLED = "cancelled"

    def __str__(self):
        return self.value


class NotificationStatus(str, Enum):
    """Notification status values."""
    UNREAD = "unread"
    READ = "read"

    def __str__(self):
        return self.value


class TransactionType(str, Enum):
    """Transaction types — what kind of ledger entry this is."""
    DEPOSIT = "deposit"
    WITHDRAWAL = "withdrawal"
    REFUND = "refund"
    FEE = "fee"
    PAYMENT = "payment"
    LOAN = "loan"

    def __str__(self):
        return self.value


class TransactionStatus(str, Enum):
    """
    Transaction (ledger entry) status values.

    Distinct from PaymentStatus:
      - PENDING  → queued, not yet posted to the ledger
      - POSTED   → successfully recorded; affects loan balance
      - FAILED   → did not execute
      - REVERSED → was posted, then reversed (correction/chargeback)
    """
    PENDING = "pending"
    POSTED = "posted"
    FAILED = "failed"
    REVERSED = "reversed"

    def __str__(self):
        return self.value