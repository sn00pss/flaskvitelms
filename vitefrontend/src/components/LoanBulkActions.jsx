import React, { useState } from "react";
import loanService from "../services/loanService";

function LoanBulkActions({ selectedLoanIds, onBulkAction }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleBulkApprove = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      for (const id of selectedLoanIds) {
        await loanService.updateLoanStatus(id, "approved");
      }
      setMessage("Selected loans approved!");
      if (onBulkAction) onBulkAction();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkReject = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      for (const id of selectedLoanIds) {
        await loanService.updateLoanStatus(id, "rejected");
      }
      setMessage("Selected loans rejected!");
      if (onBulkAction) onBulkAction();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedLoanIds.length) return null;

  return (
    <div className="flex gap-2 mb-4">
      <button
        className="bg-green-500 text-white px-3 py-1 rounded"
        disabled={loading}
        onClick={handleBulkApprove}
      >
        Bulk Approve
      </button>
      <button
        className="bg-red-500 text-white px-3 py-1 rounded"
        disabled={loading}
        onClick={handleBulkReject}
      >
        Bulk Reject
      </button>
      {message && <span className="text-green-600 ml-2">{message}</span>}
      {error && <span className="text-red-600 ml-2">{error}</span>}
    </div>
  );
}

export default LoanBulkActions;
