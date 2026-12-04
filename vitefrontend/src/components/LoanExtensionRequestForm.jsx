import React, { useState } from "react";
import api from "../services/api";

function LoanExtensionRequestForm({ loanId, onRequested }) {
  const [extraMonths, setExtraMonths] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/extension-request`, {
        extra_months: extraMonths,
        reason,
      });
      setMessage("Extension request submitted!");
      setExtraMonths("");
      setReason("");
      if (onRequested) onRequested();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Request Loan Extension</h2>
      <label className="block mb-2">Extra Months</label>
      <input
        type="number"
        min="1"
        max="24"
        value={extraMonths}
        onChange={(e) => setExtraMonths(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Reason</label>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
        required
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default LoanExtensionRequestForm;
