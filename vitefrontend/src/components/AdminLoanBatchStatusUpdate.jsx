import React, { useState } from "react";
import loanService from "../services/loanService";

function AdminLoanBatchStatusUpdate({ selectedLoanIds, onUpdated }) {
  const [status, setStatus] = useState("approved");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleBatchUpdate = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      for (const id of selectedLoanIds) {
        await loanService.updateLoanStatus(id, status);
      }
      setMessage(`Batch update to "${status}" complete!`);
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedLoanIds.length) return null;

  return (
    <div className="flex items-center gap-2 mb-4">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border p-2 rounded"
        disabled={loading}
      >
        <option value="approved">Approve</option>
        <option value="rejected">Reject</option>
        <option value="paid">Mark as Paid</option>
        <option value="overdue">Mark as Overdue</option>
      </select>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        disabled={loading}
        onClick={handleBatchUpdate}
      >
        Update Selected
      </button>
      {message && <span className="text-green-600 ml-2">{message}</span>}
      {error && <span className="text-red-600 ml-2">{error}</span>}
    </div>
  );
}

export default AdminLoanBatchStatusUpdate;
