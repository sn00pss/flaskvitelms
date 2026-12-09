"""
Loan Management System — Controllers Package

Exports controller functions for use in routes.
"""

from .auth_controller import (
    login, register, verify_email, refresh_token,
    request_password_reset, reset_password, resend_verification,
    get_user_info, logout,
)
from .user_controller import (
    get_profile, update_profile, change_password,
    get_users, update_user, update_user_role, deactivate_user,
)
from .loan_controller import (
    create_loan, get_loans, get_user_loans,
    get_loan_details, get_loan_schedule, update_loan_status,
)
from .payment_controller import (
    create_payment, get_payments, get_payment_details, process_payment_webhook,
)
from .transaction_controller import (
    create_transaction, get_transactions_by_loan, get_transaction_details,
)
from .notification_controller import (
    get_notifications, get_notification_details, mark_notification_read,
)
from .admin_controller import dashboard, get_stats, get_audit_log
from .report_controller import get_loan_report

__all__ = [
    # auth
    'login', 'register', 'verify_email', 'refresh_token',
    'request_password_reset', 'reset_password', 'resend_verification',
    'get_user_info', 'logout',
    # user
    'get_profile', 'update_profile', 'change_password',
    'get_users', 'update_user', 'update_user_role', 'deactivate_user',
    # loan
    'create_loan', 'get_loans', 'get_user_loans',
    'get_loan_details', 'get_loan_schedule', 'update_loan_status',
    # payment
    'create_payment', 'get_payments', 'get_payment_details', 'process_payment_webhook',
    # transaction
    'create_transaction', 'get_transactions_by_loan', 'get_transaction_details',
    # notification
    'get_notifications', 'get_notification_details', 'mark_notification_read',
    # admin
    'dashboard', 'get_stats', 'get_audit_log',
    # report
    'get_loan_report',
]