import React from "react";

function LoanAgreement({ loan, user }) {
  if (!loan || !user) return null;
  return (
    <div className="bg-white rounded shadow p-6 max-w-2xl mx-auto mt-4">
      <h2 className="text-xl font-bold mb-4">Loan Agreement</h2>
      <p>
        This Loan Agreement is made between <b>{user.name}</b> ("Borrower") and
        the Lender.
      </p>
      <ul className="my-4 list-disc pl-6">
        <li>
          Loan Amount: <b>${loan.amount}</b>
        </li>
        <li>
          Interest Rate: <b>{loan.interest_rate}%</b>
        </li>
        <li>
          Term: <b>{loan.term_months} months</b>
        </li>
        <li>
          Purpose: <b>{loan.purpose}</b>
        </li>
        <li>
          Status: <b>{loan.status}</b>
        </li>
      </ul>
      <p>
        By accepting this agreement, the Borrower agrees to repay the loan
        according to the schedule and terms provided.
      </p>
      <div className="mt-6 flex justify-between">
        <div>
          <div className="font-semibold">Borrower:</div>
          <div>{user.name}</div>
        </div>
        <div>
          <div className="font-semibold">Date:</div>
          <div>{new Date().toLocaleDateString()}</div>
        </div>
      </div>
    </div>
  );
}

export default LoanAgreement;
