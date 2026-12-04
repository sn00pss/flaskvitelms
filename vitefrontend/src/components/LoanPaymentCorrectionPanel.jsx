import React, { useState } from "react";
import api from "../services/api";

function LoanPaymentCorrectionPanel({ paymentId, onCorrected }) {
  const [correctedAmount, setCorrectedAmount] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCorrect = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/payments/${paymentId}/correction`, {
        corrected_amount: correctedAmount,
        reason,
      });
      setMessage("Payment correction submitted!");
      setCorrectedAmount("");
      setReason("");
      if (onCorrected) onCorrected();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleCorrect}
    >
      <h2 className="text-xl font-bold mb-4">Correct Payment</h2>
      <label className="block mb-2">Corrected Amount</label>
      <input
        type="number"
        min="1"
        value={correctedAmount}
        onChange={(e) => setCorrectedAmount(e.target.value)}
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
        {loading ? "Submitting..." : "Submit Correction"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default LoanPaymentCorrectionPanel;
