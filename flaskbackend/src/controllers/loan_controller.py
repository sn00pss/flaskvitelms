from flask import request
from src.models.loan import Loan
from src.extensions import db
from src.utils.response import success_response, error_response

def create_loan(user_id):
    data = request.get_json()

    required = ["amount", "interest_rate", "term_months"]
    if not data or not all(k in data for k in required):
        return error_response("invalid_input", "Amount, interest rate, and term months are required", 400)

    try:
        loan = Loan(
            borrower_id=user_id,
            amount=data["amount"],
            interest_rate=data["interest_rate"],
            term_months=data["term_months"],
            purpose=data.get("purpose")
        )
        loan.validate()

        db.session.add(loan)
        db.session.commit()

        return success_response(
            data={"loan": loan.to_dict()},
            message="Loan created successfully",
            status=201
        )
    except Exception as e:
        return error_response("server_error", str(e), 500)


def get_loans(page=1, per_page=20):
    loans = Loan.query.paginate(page=page, per_page=per_page, error_out=False)
    return success_response({
        "loans": [l.to_dict() for l in loans.items],
        "pagination": {
            "total": loans.total,
            "pages": loans.pages,
            "current_page": loans.page,
            "per_page": loans.per_page
        }
    })


def get_user_loans(user_id):
    loans = Loan.query.filter_by(borrower_id=user_id).all()
    return success_response({"loans": [l.to_dict() for l in loans]})


def get_loan_details(loan_id):
    loan = Loan.query.get(loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)
    return success_response({"loan": loan.to_dict()})


def update_loan_status(loan_id):
    data = request.get_json()
    if "status" not in data:
        return error_response("invalid_input", "Status is required", 400)

    loan = Loan.query.get(loan_id)
    if not loan:
        return error_response("not_found", "Loan not found", 404)

    loan.status = data["status"]
    db.session.commit()

    return success_response({"loan": loan.to_dict()}, "Loan status updated successfully")