import React from "react";

function UserLoanEligibilityCard({ eligibility }) {
  if (!eligibility) return <div>Eligibility information not available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Eligibility</h2>
      <div>
        <span className="font-semibold">Eligible Amount:</span> $
        {eligibility.amount}
      </div>
      <div>
        <span className="font-semibold">Interest Rate:</span>{" "}
        {eligibility.interest_rate}%
      </div>
      <div>
        <span className="font-semibold">Term:</span> {eligibility.term_months}{" "}
        months
      </div>
      <div>
        <span className="font-semibold">Status:</span>{" "}
        <span
          className={
            eligibility.is_eligible ? "text-green-600" : "text-red-600"
          }
        >
          {eligibility.is_eligible ? "Eligible" : "Not Eligible"}
        </span>
      </div>
      {eligibility.reason && (
        <div className="mt-2 text-sm text-gray-600">
          <span className="font-semibold">Reason:</span> {eligibility.reason}
        </div>
      )}
    </div>
  );
}

export default UserLoanEligibilityCard;
