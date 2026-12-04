import React, { useState } from "react";
import api from "../services/api";

function LoanPaymentDisputeForm({ paymentId, onSubmitted }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/payments/${paymentId}/dispute`, { reason, details });
      setMessage("Dispute submitted!");
      setReason("");
      setDetails("");
      if (onSubmitted) onSubmitted();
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
      <h2 className="text-xl font-bold mb-4">Dispute Payment</h2>
      <label className="block mb-2">Reason</label>
      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Details</label>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
        required
      />
      <button
        type="submit"
        className="bg-red-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit Dispute"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default LoanPaymentDisputeForm;
