import React, { useState } from "react";
import api from "../services/api";

function AdminLoanWriteOffPanel({ loanId, onWrittenOff }) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleWriteOff = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/write-off`, { reason });
      setMessage("Loan written off!");
      setReason("");
      if (onWrittenOff) onWrittenOff();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleWriteOff}
    >
      <h2 className="text-lg font-bold mb-2">Write Off Loan</h2>
      <label className="block mb-2">Reason for Write-Off</label>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
        required
      />
      <button
        type="submit"
        className="bg-red-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Writing Off..." : "Write Off"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanWriteOffPanel;
