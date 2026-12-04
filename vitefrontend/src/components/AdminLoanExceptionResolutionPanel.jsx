import React, { useState } from "react";
import api from "../services/api";

function AdminLoanExceptionResolutionPanel({ exceptionId, onResolved }) {
  const [resolution, setResolution] = useState("");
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
      await api.post(`/exceptions/${exceptionId}/resolve`, {
        resolution,
        notes,
      });
      setMessage("Exception resolved!");
      setResolution("");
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
      <h2 className="text-xl font-bold mb-4">Resolve Exception</h2>
      <label className="block mb-2">Resolution</label>
      <input
        type="text"
        value={resolution}
        onChange={(e) => setResolution(e.target.value)}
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
        {loading ? "Resolving..." : "Resolve"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanExceptionResolutionPanel;
