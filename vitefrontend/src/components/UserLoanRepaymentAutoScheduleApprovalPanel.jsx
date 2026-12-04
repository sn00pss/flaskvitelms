import React, { useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleApprovalPanel({
  scheduleId,
  onApproved,
  onRejected,
}) {
  const [decision, setDecision] = useState("");
  const [notes, setNotes] = useState("");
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
        await api.post(`/auto-schedules/${scheduleId}/approve`, { notes });
        setMessage("Auto-schedule approved!");
        if (onApproved) onApproved();
      } else if (decision === "reject") {
        await api.post(`/auto-schedules/${scheduleId}/reject`, { notes });
        setMessage("Auto-schedule rejected.");
        if (onRejected) onRejected();
      }
      setNotes("");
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
      <h2 className="text-xl font-bold mb-4">
        Auto Repayment Schedule Approval
      </h2>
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
      <label className="block mb-2">Notes</label>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
      />
      <button
        type="submit"
        className="bg-green-500 text-white px-4 py-2 rounded"
        disabled={loading || !decision}
      >
        {loading ? "Processing..." : "Submit"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default UserLoanRepaymentAutoScheduleApprovalPanel;
