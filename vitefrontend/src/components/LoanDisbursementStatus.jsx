import React from "react";

function LoanDisbursementStatus({ status, disbursedAt, reference }) {
  let color = "gray";
  if (status === "disbursed") color = "green";
  else if (status === "pending") color = "yellow";
  else if (status === "failed") color = "red";

  return (
    <div className={`bg-${color}-100 rounded shadow p-4 max-w-md mx-auto mb-4`}>
      <h2 className="text-lg font-bold mb-2">Disbursement Status</h2>
      <div>
        <span className="font-semibold">Status:</span>{" "}
        <span className={`text-${color}-700 font-bold`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>
      {disbursedAt && (
        <div>
          <span className="font-semibold">Disbursed At:</span>{" "}
          {new Date(disbursedAt).toLocaleString()}
        </div>
      )}
      {reference && (
        <div>
          <span className="font-semibold">Reference:</span> {reference}
        </div>
      )}
    </div>
  );
}

export default LoanDisbursementStatus;
