import React from "react";

function LoanTable({ loans, onSelectLoan }) {
  return (
    <table className="min-w-full border">
      <thead>
        <tr>
          <th>ID</th>
          <th>Amount</th>
          <th>Interest</th>
          <th>Term</th>
          <th>Status</th>
          <th>Borrower</th>
          <th>Created</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {loans.map((loan) => (
          <tr key={loan.id}>
            <td>{loan.id}</td>
            <td>${loan.amount.toLocaleString()}</td>
            <td>{loan.interest_rate}%</td>
            <td>{loan.term_months} mo</td>
            <td>{loan.status}</td>
            <td>{loan.borrower_id}</td>
            <td>{new Date(loan.created_at).toLocaleDateString()}</td>
            <td>
              <button
                className="text-blue-600 underline"
                onClick={() => onSelectLoan && onSelectLoan(loan)}
              >
                Details
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default LoanTable;
