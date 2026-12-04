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
    """Loan status values."""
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
    """Transaction types."""
    DEPOSIT = "deposit"
    WITHDRAWAL = "withdrawal"
    REFUND = "refund"
    FEE = "fee"
    PAYMENT = "payment"     # <- Add if used for loan/payment systems
    LOAN = "loan"           # <- Add if you have loan-creation txns

    def __str__(self):
        return self.value