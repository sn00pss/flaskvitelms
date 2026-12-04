import React, { useState } from "react";
import api from "../services/api";

function AdminLoanInterestAdjustment({ loanId, currentRate, onAdjusted }) {
  const [newRate, setNewRate] = useState(currentRate || "");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdjust = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/adjust-interest`, {
        new_rate: newRate,
        reason,
      });
      setMessage("Interest rate adjusted!");
      if (onAdjusted) onAdjusted(newRate);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleAdjust}
    >
      <h2 className="text-lg font-bold mb-2">Adjust Interest Rate</h2>
      <label className="block mb-2">New Interest Rate (%)</label>
      <input
        type="number"
        min="0"
        step="0.01"
        value={newRate}
        onChange={(e) => setNewRate(e.target.value)}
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
        className="bg-yellow-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Adjusting..." : "Adjust"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanInterestAdjustment;
