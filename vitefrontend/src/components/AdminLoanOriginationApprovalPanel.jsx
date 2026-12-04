import React, { useState } from "react";
import api from "../services/api";

function AdminLoanOriginationApprovalPanel({ loanId, onApproved, onRejected }) {
  const [decision, setDecision] = useState("");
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
      if (decision === "approve") {
        await api.post(`/loans/${loanId}/approve`, { reason });
        setMessage("Loan approved!");
        if (onApproved) onApproved();
      } else if (decision === "reject") {
        await api.post(`/loans/${loanId}/reject`, { reason });
        setMessage("Loan rejected.");
        if (onRejected) onRejected();
      }
      setReason("");
      setDecision("");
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
      <h2 className="text-xl font-bold mb-4">Origination Approval</h2>
      <label className="block mb-2">Decision</label>
      <select
        value={decision}
        onChange={(e) => setDecision(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      >
        <option value="">Select...</option>
        <option value="approve">Approve</option>
        <option value="reject">Reject</option>
      </select>
      <label className="block mb-2">Reason / Notes</label>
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
        disabled={loading || !decision}
      >
        {loading ? "Processing..." : "Submit"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanOriginationApprovalPanel;
