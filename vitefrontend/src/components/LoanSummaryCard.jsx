import React from "react";
import LoanStatusBadge from "./LoanStatusBadge";

function LoanSummaryCard({ loan, onClick }) {
  return (
    <div
      className="bg-white rounded shadow p-4 mb-4 cursor-pointer hover:bg-gray-50"
      onClick={() => onClick && onClick(loan)}
    >
      <div className="flex justify-between items-center">
        <div>
          <div className="font-bold">Loan #{loan.id}</div>
          <div className="text-sm text-gray-600">{loan.purpose}</div>
        </div>
        <LoanStatusBadge status={loan.status} />
      </div>
      <div className="mt-2 flex gap-4">
        <div>
          Amount: <span className="font-semibold">${loan.amount}</span>
        </div>
        <div>
          Term: <span className="font-semibold">{loan.term_months} mo</span>
        </div>
        <div>
          Interest: <span className="font-semibold">{loan.interest_rate}%</span>
        </div>
      </div>
      <div className="text-xs text-gray-400 mt-2">
        Created: {new Date(loan.created_at).toLocaleString()}
      </div>
    </div>
  );
}

export default LoanSummaryCard;
