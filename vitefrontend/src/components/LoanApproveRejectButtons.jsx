import React, { useState } from "react";
import loanService from "../services/loanService";

function LoanApproveRejectButtons({ loanId, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAction = async (status) => {
    setLoading(true);
    setError("");
    try {
      await loanService.updateLoanStatus(loanId, status);
      if (onStatusChange) onStatusChange(status);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        className="bg-green-500 text-white px-3 py-1 rounded"
        disabled={loading}
        onClick={() => handleAction("approved")}
      >
        Approve
      </button>
      <button
        className="bg-red-500 text-white px-3 py-1 rounded"
        disabled={loading}
        onClick={() => handleAction("rejected")}
      >
        Reject
      </button>
      {error && <span className="text-red-600 ml-2">{error}</span>}
    </div>
  );
}

export default LoanApproveRejectButtons;
