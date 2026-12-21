// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\borrowers\BorrowerDetailPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import borrowerService from "../../services/borrowerService";

const TABS = ["Overview", "Loans", "Files", "Notes", "Timeline"];

export default function BorrowerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [borrower, setBorrower] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Overview");
  const [newNote, setNewNote] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  const fetchBorrower = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const b = await borrowerService.get(id);
      setBorrower(b);
      setNotes(b.notes || []);
    } catch (err) {
      setError(err?.message || "Failed to load borrower");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBorrower();
  }, [fetchBorrower]);

  const handleRestrict = async () => {
    const reason = window.prompt("Restriction reason (optional):", borrower.restriction_reason || "");
    if (reason === null) return; // cancelled
    try {
      await borrowerService.setRestriction(id, true, reason || "");
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to restrict");
    }
  };

  const handleUnrestrict = async () => {
    try {
      await borrowerService.setRestriction(id, false, "");
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to unrestrict");
    }
  };

  const handleToggleActive = async () => {
    try {
      await borrowerService.setActive(id, !borrower.is_active);
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to toggle active");
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setAddingNote(true);
    try {
      await borrowerService.addNote(id, newNote.trim());
      setNewNote("");
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to add note");
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (error) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
        <Link to="/borrowers" className="text-red-600 hover:text-red-800 mt-4 inline-block">← Back to Borrowers</Link>
      </div>
    );
  }
  if (!borrower) return <div className="p-8">Borrower not found.</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-5xl mx-auto">
        {/* Profile header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4 border-l-4 border-red-600">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-700 font-bold text-2xl overflow-hidden">
                {borrower.photo_url ? (
                  <img src={borrower.photo_url} alt={borrower.display_name} className="w-full h-full object-cover" />
                ) : (
                  <span>{(borrower.first_name || borrower.business_name || "?").substring(0, 1).toUpperCase()}</span>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-red-700">{borrower.display_name}</h1>
                <div className="text-sm text-gray-600 font-mono">{borrower.borrower_number}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {borrower.mobile || "—"} · {borrower.email || "—"}
                </div>
                <div className="mt-1 flex gap-2">
                  {borrower.is_active === false && (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gray-200 text-gray-700">INACTIVE</span>
                  )}
                  {borrower.is_restricted && (
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800">
                      RESTRICTED{borrower.restriction_reason ? ` — ${borrower.restriction_reason}` : ""}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/borrowers/${borrower.id}/edit`}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded font-medium"
              >
                Edit
              </Link>
              {borrower.is_restricted ? (
                <button onClick={handleUnrestrict} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded font-medium">
                  Unrestrict
                </button>
              ) : (
                <button onClick={handleRestrict} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded font-medium">
                  Restrict
                </button>
              )}
              <button
                onClick={handleToggleActive}
                className={borrower.is_active ? "bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium" : "bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium"}
              >
                {borrower.is_active ? "Deactivate" : "Activate"}
              </button>
              <Link
                to="/loans"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium"
              >
                My Loans
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 border-b border-gray-200">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 font-medium rounded-t ${
                tab === t
                  ? "bg-red-100 text-red-800 border-b-2 border-red-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "Overview" && (
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="First Name" value={borrower.first_name} />
              <Field label="Last Name" value={borrower.last_name} />
              <Field label="Business Name" value={borrower.business_name} />
              <Field label="Date of Birth" value={borrower.date_of_birth} />
              <Field label="Gender" value={borrower.gender} />
              <Field label="Title" value={borrower.title} />
              <Field label="Mobile" value={borrower.mobile} />
              <Field label="Email" value={borrower.email} />
              <Field label="Address" value={borrower.address} full />
              <Field label="Description" value={borrower.description} full />
              <Field label="Created" value={borrower.created_at ? new Date(borrower.created_at).toLocaleString() : "—"} />
              <Field label="Borrower Number" value={borrower.borrower_number} />
            </div>
            {borrower.custom_fields && Object.keys(borrower.custom_fields).length > 0 && (
              <div className="mt-6 border-t pt-4">
                <h3 className="text-lg font-semibold text-red-700 mb-3">Custom Fields</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(borrower.custom_fields).map(([key, value]) => (
                    <Field key={key} label={key.replace(/_/g, " ").toUpperCase()} value={value} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "Loans" && (
          <div className="bg-white rounded-2xl shadow p-6">
            {(!borrower.loans || borrower.loans.length === 0) ? (
              <div className="text-gray-500 text-center py-6">No loans yet for this borrower.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-red-100 text-red-900">
                  <tr>
                    <th className="p-2 text-left">Loan #</th>
                    <th className="p-2 text-right">Amount</th>
                    <th className="p-2 text-right">Total Owed</th>
                    <th className="p-2 text-right">Remaining</th>
                    <th className="p-2 text-left">Status</th>
                    <th className="p-2 text-left">Created</th>
                    <th className="p-2 text-right"></th>
                  </tr>
                </thead>
                <tbody>
                  {borrower.loans.map((l) => (
                    <tr key={l.id} className="border-b border-gray-100 hover:bg-red-50">
                      <td className="p-2 font-mono">#{l.id}</td>
                      <td className="p-2 text-right">₱{Number(l.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-2 text-right">₱{Number(l.total_owed).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-2 text-right">₱{Number(l.remaining_balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-2 uppercase text-xs">{l.status}</td>
                      <td className="p-2 text-xs">{l.created_at ? new Date(l.created_at).toLocaleDateString() : "—"}</td>
                      <td className="p-2 text-right">
                        <Link to={`/loans/${l.id}`} className="text-red-600 hover:text-red-800 font-medium">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "Files" && (
          <div className="bg-white rounded-2xl shadow p-6 text-gray-500 text-center py-8">
            File uploads will be available in Phase 3.
          </div>
        )}

        {tab === "Notes" && (
          <div className="bg-white rounded-2xl shadow p-6">
            <form onSubmit={handleAddNote} className="mb-4">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note..."
                rows="2"
                className="w-full p-2 border border-gray-300 rounded mb-2"
              />
              <button
                type="submit"
                disabled={addingNote || !newNote.trim()}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium"
              >
                {addingNote ? "Adding..." : "Add Note"}
              </button>
            </form>

            {notes.length === 0 ? (
              <div className="text-gray-500 text-center py-4">No notes yet.</div>
            ) : (
              <ul className="space-y-3">
                {notes.map((n) => (
                  <li key={n.id} className="border border-gray-200 rounded p-3 bg-gray-50">
                    <div className="text-sm">{n.text}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {n.author_name || "System"} · {n.created_at ? new Date(n.created_at).toLocaleString() : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "Timeline" && (
          <div className="bg-white rounded-2xl shadow p-6 text-gray-500 text-center py-8">
            Timeline (borrower audit entries) will be added in a future phase.
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, full }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
      <div className="text-sm text-gray-900 mt-0.5">{value || "—"}</div>
    </div>
  );
}