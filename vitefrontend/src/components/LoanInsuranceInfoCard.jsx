import React from "react";

function LoanInsuranceInfoCard({ insurance }) {
  if (!insurance) return <div>No insurance information available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Insurance Information</h2>
      <div>
        <span className="font-semibold">Provider:</span> {insurance.provider}
      </div>
      <div>
        <span className="font-semibold">Policy Number:</span>{" "}
        {insurance.policy_number}
      </div>
      <div>
        <span className="font-semibold">Coverage Amount:</span> $
        {insurance.coverage_amount}
      </div>
      <div>
        <span className="font-semibold">Status:</span> {insurance.status}
      </div>
      {insurance.documentUrl && (
        <div className="mt-2">
          <a
            href={insurance.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View Policy Document
          </a>
        </div>
      )}
    </div>
  );
}

export default LoanInsuranceInfoCard;
