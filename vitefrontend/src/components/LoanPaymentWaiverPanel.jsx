import React, { useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverPanel({ paymentId, onWaived }) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleWaive = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/payments/${paymentId}/waive`, { reason });
      setMessage("Payment waiver submitted!");
      setReason("");
      if (onWaived) onWaived();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleWaive}
    >
      <h2 className="text-xl font-bold mb-4">Waive Payment</h2>
      <label className="block mb-2">Reason for Waiver</label>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
        required
      />
      <button
        type="submit"
        className="bg-green-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Waive Payment"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default LoanPaymentWaiverPanel;
