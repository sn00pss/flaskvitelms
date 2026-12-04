import React from "react";
import LoanStatusBadge from "./LoanStatusBadge";

function LoanDetailsCard({ loan }) {
  if (!loan) return <div>No loan selected.</div>;

  return (
    <div className="bg-white rounded shadow p-6 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-2">Loan #{loan.id}</h2>
      <div className="mb-2">
        <span className="font-semibold">Amount:</span> ${loan.amount}
      </div>
      <div className="mb-2">
        <span className="font-semibold">Interest Rate:</span>{" "}
        {loan.interest_rate}%
      </div>
      <div className="mb-2">
        <span className="font-semibold">Term:</span> {loan.term_months} months
      </div>
      <div className="mb-2">
        <span className="font-semibold">Purpose:</span> {loan.purpose}
      </div>
      <div className="mb-2">
        <span className="font-semibold">Status:</span>{" "}
        <LoanStatusBadge status={loan.status} />
      </div>
      <div className="mb-2">
        <span className="font-semibold">Created:</span>{" "}
        {new Date(loan.created_at).toLocaleString()}
      </div>
      <div className="mb-2">
        <span className="font-semibold">Updated:</span>{" "}
        {new Date(loan.updated_at).toLocaleString()}
      </div>
    </div>
  );
}

export default LoanDetailsCard;
