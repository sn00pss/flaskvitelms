import React, { useState } from "react";
import api from "../../../services/api";

function AdminLoanCollectionPanel({ loanId, onCollected }) {
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCollect = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/collect`, { amount, notes });
      setMessage("Collection recorded!");
      setAmount("");
      setNotes("");
      if (onCollected) onCollected();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleCollect}
    >
      <h2 className="text-lg font-bold mb-2">Record Loan Collection</h2>
      <label className="block mb-2">Collected Amount</label>
      <input
        type="number"
        min="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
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
        className="bg-green-600 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Recording..." : "Record Collection"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanCollectionPanel;
