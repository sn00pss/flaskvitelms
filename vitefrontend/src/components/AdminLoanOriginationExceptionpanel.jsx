import React, { useState } from "react";
import api from "../services/api";

function AdminLoanOriginationExceptionPanel({ loanId, onResolved }) {
  const [exceptionType, setExceptionType] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResolve = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/origination-exception`, {
        exception_type: exceptionType,
        notes,
      });
      setMessage("Exception resolved!");
      setExceptionType("");
      setNotes("");
      if (onResolved) onResolved();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleResolve}
    >
      <h2 className="text-xl font-bold mb-4">Origination Exception</h2>
      <label className="block mb-2">Exception Type</label>
      <input
        type="text"
        value={exceptionType}
        onChange={(e) => setExceptionType(e.target.value)}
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
        className="bg-yellow-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Resolving..." : "Resolve Exception"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanOriginationExceptionPanel;
