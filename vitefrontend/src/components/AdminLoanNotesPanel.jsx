import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanNotesPanel({ loanId }) {
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/loans/${loanId}/notes`);
      setNotes(res.notes || []);
    } catch {
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loanId) fetchNotes();
    // eslint-disable-next-line
  }, [loanId]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post(`/loans/${loanId}/notes`, { note });
      setNote("");
      setMessage("Note added!");
      fetchNotes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Notes</h2>
      <form onSubmit={handleAddNote} className="mb-2">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="border p-2 w-full mb-2"
          rows={2}
          placeholder="Add a note..."
          required
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Add Note
        </button>
      </form>
      {message && <div className="text-green-600 mb-2">{message}</div>}
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {loading ? (
        <div>Loading notes...</div>
      ) : (
        <ul>
          {notes.map((n) => (
            <li key={n.id} className="mb-2 border-b pb-1">
              <div>{n.note}</div>
              <div className="text-xs text-gray-400">
                {new Date(n.created_at).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminLoanNotesPanel;
