import React, { useState } from "react";
import loanService from "../services/loanService";

function AdminLoanDeleteButton({ loanId, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    setError("");
    try {
      await loanService.deleteLoan(loanId);
      if (onDeleted) onDeleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setConfirm(false);
    }
  };

  return (
    <div className="inline-block">
      {confirm ? (
        <span>
          <button
            className="bg-red-500 text-white px-3 py-1 rounded mr-2"
            disabled={loading}
            onClick={handleDelete}
          >
            Confirm Delete
          </button>
          <button
            className="bg-gray-300 text-gray-700 px-3 py-1 rounded"
            disabled={loading}
            onClick={() => setConfirm(false)}
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          className="bg-red-500 text-white px-3 py-1 rounded"
          onClick={() => setConfirm(true)}
        >
          Delete Loan
        </button>
      )}
      {error && <span className="text-red-600 ml-2">{error}</span>}
    </div>
  );
}

export default AdminLoanDeleteButton;
