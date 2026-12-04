import React, { useState } from "react";
import api from "../services/api";

function AdminLoanRiskOverridePanel({ loanId, currentRisk, onOverride }) {
  const [riskLevel, setRiskLevel] = useState(currentRisk || "Low");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOverride = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/risk-override`, {
        risk_level: riskLevel,
        reason,
      });
      setMessage("Risk level overridden!");
      if (onOverride) onOverride(riskLevel);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleOverride}
    >
      <h2 className="text-lg font-bold mb-2">Override Risk Level</h2>
      <label className="block mb-2">Risk Level</label>
      <select
        value={riskLevel}
        onChange={(e) => setRiskLevel(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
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
        {loading ? "Overriding..." : "Override"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanRiskOverridePanel;
