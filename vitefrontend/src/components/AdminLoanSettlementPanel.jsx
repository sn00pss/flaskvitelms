import React, { useState } from "react";
import api from "../services/api";

function AdminLoanSettlementPanel({ loanId, onSettled }) {
  const [settlementAmount, setSettlementAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSettle = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/settle`, {
        amount: settlementAmount,
        notes,
      });
      setMessage("Loan settled!");
      setSettlementAmount("");
      setNotes("");
      if (onSettled) onSettled();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSettle}
    >
      <h2 className="text-lg font-bold mb-2">Settle Loan</h2>
      <label className="block mb-2">Settlement Amount</label>
      <input
        type="number"
        min="1"
        value={settlementAmount}
        onChange={(e) => setSettlementAmount(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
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
        disabled={loading}
      >
        {loading ? "Settling..." : "Settle"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanSettlementPanel;
