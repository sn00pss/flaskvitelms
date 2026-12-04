import React, { useState } from "react";
import api from "../services/api";

function AdminLoanChargebackPanel({ paymentId, onChargeback }) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChargeback = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/payments/${paymentId}/chargeback`, { reason });
      setMessage("Chargeback processed!");
      setReason("");
      if (onChargeback) onChargeback();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleChargeback}
    >
      <h2 className="text-xl font-bold mb-4">Process Chargeback</h2>
      <label className="block mb-2">Reason for Chargeback</label>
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
        {loading ? "Processing..." : "Process Chargeback"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanChargebackPanel;
