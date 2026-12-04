import React from "react";

function PromissoryNote({ loan, user }) {
  if (!loan || !user) return null;
  return (
    <div className="bg-white rounded shadow p-6 max-w-2xl mx-auto mt-4">
      <h2 className="text-xl font-bold mb-4">Promissory Note</h2>
      <p>
        I, <b>{user.name}</b>, hereby promise to pay the sum of{" "}
        <b>${loan.amount}</b> to the Lender, with interest at the rate of{" "}
        <b>{loan.interest_rate}%</b> per annum, for a term of{" "}
        <b>{loan.term_months} months</b>.
      </p>
      <p className="my-4">
        Payments will be made according to the agreed schedule. Failure to pay
        may result in additional charges or legal action.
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

export default PromissoryNote;
