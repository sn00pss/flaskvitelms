import React from "react";

function LoanPenaltyInfoCard({ penalty }) {
  if (!penalty) return <div>No penalty information available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Penalty Information</h2>
      <div>
        <span className="font-semibold">Type:</span> {penalty.type}
      </div>
      <div>
        <span className="font-semibold">Amount:</span> ${penalty.amount}
      </div>
      <div>
        <span className="font-semibold">Reason:</span> {penalty.reason}
      </div>
      {penalty.applied_at && (
        <div>
          <span className="font-semibold">Applied At:</span>{" "}
          {new Date(penalty.applied_at).toLocaleString()}
        </div>
      )}
      {penalty.status && (
        <div>
          <span className="font-semibold">Status:</span> {penalty.status}
        </div>
      )}
    </div>
  );
}

export default LoanPenaltyInfoCard;
