// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\borrowers\BorrowerDetailPage.jsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import borrowerService from "../../services/borrowerService";
import api from "../../services/api";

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
  const [linkingUser, setLinkingUser] = useState(false);

  // Photo state
  const photoInputRef = useRef(null);
  const [photoBlobUrl, setPhotoBlobUrl] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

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

  // Fetch photo as blob when borrower has a photo_url
  useEffect(() => {
    if (!borrower?.photo_url) {
      if (photoBlobUrl) {
        URL.revokeObjectURL(photoBlobUrl);
        setPhotoBlobUrl(null);
      }
      return;
    }
    let revoked = false;
    (async () => {
      try {
        const res = await api.get(`/borrowers/${borrower.id}/photo`, { responseType: "blob" });
        const url = URL.createObjectURL(res);
        if (!revoked) setPhotoBlobUrl(url);
      } catch (err) {
        console.error("Photo fetch failed:", err);
      }
    })();
    return () => {
      revoked = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [borrower?.id, borrower?.photo_url]);

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingPhoto(true);
    try {
      await borrowerService.uploadPhoto(borrower.id, file);
      await fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    if (!confirm("Remove profile photo?")) return;
    try {
      await borrowerService.deletePhoto(borrower.id);
      await fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to remove photo");
    }
  };

  const handleRestrict = async () => {
    const reason = window.prompt("Restriction reason (optional):", borrower.restriction_reason || "");
    if (reason === null) return;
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

  const handleLinkUser = async () => {
    const raw = window.prompt(
      "Enter the User ID number (e.g., 3), or leave blank to auto-link by email:"
    );
    if (raw === null) return;

    const trimmed = raw.trim();
    if (!trimmed) {
      try {
        await borrowerService.autoLinkUser(id);
        fetchBorrower();
      } catch (err) {
        setError(err?.message || "Auto-link failed");
      }
      return;
    }

    // Extract just the number — accepts "3", "user 3", "user_id: 3", "User #3"
    const match = trimmed.match(/\d+/);
    const numericId = match ? Number(match[0]) : NaN;
    if (!numericId || Number.isNaN(numericId)) {
      setError("Invalid User ID — please enter a number (e.g., 3)");
      return;
    }

    setLinkingUser(true);
    try {
      await borrowerService.linkUser(id, numericId);
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to link user");
    } finally {
      setLinkingUser(false);
    }
  };

  const handleUnlinkUser = async () => {
    if (!confirm("Unlink the current user from this borrower?")) return;
    try {
      await borrowerService.unlinkUser(id);
      fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to unlink");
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

  const handleDownloadFile = async (file) => {
    try {
      const res = await api.get(
        `/borrowers/${borrower.id}/files/${file.id}/download`,
        { responseType: "blob" }
      );
      const url = URL.createObjectURL(res);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || "Failed to download");
    }
  };

  const handleDeleteFile = async (file) => {
    if (!confirm(`Delete "${file.filename}"?`)) return;
    try {
      await borrowerService.deleteDocument(borrower.id, file.id);
      await fetchBorrower();
    } catch (err) {
      setError(err?.message || "Failed to delete");
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (error && !borrower) {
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
              {/* Photo with upload controls */}
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-700 font-bold text-2xl overflow-hidden">
                  {photoBlobUrl ? (
                    <img src={photoBlobUrl} alt={borrower.display_name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{(borrower.first_name || borrower.business_name || "?").substring(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <div className="absolute -bottom-2 -right-2 flex gap-1">
                  <button
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="text-xs bg-gray-800 hover:bg-gray-900 text-white rounded-full px-2 py-1 disabled:opacity-50"
                    title="Upload photo"
                  >
                    {uploadingPhoto ? "..." : "📷"}
                  </button>
                  {photoBlobUrl && (
                    <button
                      onClick={handleRemovePhoto}
                      className="text-xs bg-red-600 hover:bg-red-700 text-white rounded-full px-2 py-1"
                      title="Remove photo"
                    >
                      ✕
                    </button>
                  )}
                </div>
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
                 {borrower.linked_user && (
                     <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-800">
                       🔗 Linked to {borrower.linked_user.email}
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
                className={borrower.is_active
                  ? "bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium"
                  : "bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium"}
              >
                {borrower.is_active ? "Deactivate" : "Activate"}
              </button>
              <Link
                to={`/loans/apply?borrower=${borrower.id}`}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium"
              >
                Apply for Loan
              </Link>
              {borrower.linked_user ? (
                <button
                  onClick={handleUnlinkUser}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded font-medium"
                >
                  Unlink User
                </button>
              ) : (
                <button
                  onClick={handleLinkUser}
                  disabled={linkingUser}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium"
                >
                  {linkingUser ? "Linking..." : "🔗 Link User"}
                </button>
              )}
              <Link
                to="/loans"
                className="bg-white hover:bg-gray-50 border border-red-600 text-red-600 px-4 py-2 rounded font-medium"
              >
                My Loans
              </Link>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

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

        {/* Tab: Overview */}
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
              <Field
                label="Linked User"
                value={
                  borrower.linked_user
                    ? `${borrower.linked_user.name} (${borrower.linked_user.email}) — ${borrower.linked_user.role}`
                    : "— (not linked)"
                }
              />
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

        {/* Tab: Loans */}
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

        {/* Tab: Files */}
        {tab === "Files" && (
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-red-700">Documents</h3>
              <FileUploadButton borrowerId={borrower.id} onUploaded={fetchBorrower} />
            </div>
            {(!borrower.files || borrower.files.length === 0) ? (
              <div className="text-gray-500 text-center py-6">
                No documents uploaded yet.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-red-100 text-red-900">
                  <tr>
                    <th className="p-2 text-left">Filename</th>
                    <th className="p-2 text-left">Type</th>
                    <th className="p-2 text-right">Size</th>
                    <th className="p-2 text-left">Uploaded By</th>
                    <th className="p-2 text-left">Date</th>
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrower.files.map((f) => (
                    <tr key={f.id} className="border-b border-gray-100 hover:bg-red-50">
                      <td className="p-2 font-medium">{f.filename}</td>
                      <td className="p-2 text-xs">{f.mime_type}</td>
                      <td className="p-2 text-right text-xs">
                        {(f.size_bytes / 1024).toFixed(1)} KB
                      </td>
                      <td className="p-2 text-xs">{f.uploader_name || "—"}</td>
                      <td className="p-2 text-xs">
                        {f.created_at ? new Date(f.created_at).toLocaleString() : "—"}
                      </td>
                      <td className="p-2 text-right">
                        <button
                          onClick={() => handleDownloadFile(f)}
                          className="text-blue-600 hover:text-blue-800 mr-3 text-xs font-medium"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleDeleteFile(f)}
                          className="text-red-600 hover:text-red-800 text-xs font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab: Notes */}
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

        {/* Tab: Timeline */}
        {tab === "Timeline" && (
          <TimelineTab borrowerId={borrower.id} />
        )}
      </div>
    </div>
  );
}

function TimelineTab({ borrowerId }) {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const entries = await borrowerService.getTimeline(borrowerId);
        setTimeline(entries);
      } catch (err) {
        setError(err?.message || "Failed to load timeline");
      } finally {
        setLoading(false);
      }
    })();
  }, [borrowerId]);

  const ACTION_COLORS = {
    borrower_created: "bg-blue-100 text-blue-800",
    borrower_updated: "bg-gray-100 text-gray-800",
    borrower_restricted: "bg-red-100 text-red-800",
    borrower_unrestricted: "bg-green-100 text-green-800",
    borrower_activated: "bg-green-100 text-green-800",
    borrower_deactivated: "bg-gray-100 text-gray-800",
    borrower_photo_uploaded: "bg-purple-100 text-purple-800",
    borrower_photo_deleted: "bg-red-100 text-red-800",
    borrower_file_uploaded: "bg-purple-100 text-purple-800",
    borrower_file_deleted: "bg-red-100 text-red-800",
    borrower_fields_updated: "bg-teal-100 text-teal-800",
    loan_created: "bg-orange-100 text-orange-800",
    loan_approved: "bg-green-100 text-green-800",
    loan_rejected: "bg-red-100 text-red-800",
    loan_disbursed: "bg-teal-100 text-teal-800",
    loan_status_changed: "bg-yellow-100 text-yellow-800",
    payment_created: "bg-orange-100 text-orange-800",
  };

  const formatDetails = (details) => {
    if (!details) return "—";
    try {
      const parsed = JSON.parse(details);
      return Object.entries(parsed)
        .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
        .join(", ");
    } catch {
      return details;
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading timeline...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      {timeline.length === 0 ? (
        <div className="text-gray-500 text-center py-6">
          No timeline entries yet for this borrower.
        </div>
      ) : (
        <div className="space-y-2">
          {timeline.map((entry) => (
            <div key={entry.id} className="flex gap-3 border-b border-gray-100 pb-2">
              <div className="text-xs text-gray-500 whitespace-nowrap w-40">
                {entry.created_at ? new Date(entry.created_at).toLocaleString() : "—"}
              </div>
              <div className="flex-1">
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${ACTION_COLORS[entry.action] || "bg-gray-100 text-gray-800"}`}>
                  {entry.action.replace(/_/g, " ")}
                </span>
                <div className="text-sm text-gray-700 mt-1">{formatDetails(entry.details)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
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

function FileUploadButton({ borrowerId, onUploaded }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      await borrowerService.uploadDocument(borrowerId, file);
      if (onUploaded) onUploaded();
    } catch (err) {
      setUploadError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
        onChange={handleChange}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium text-sm"
      >
        {uploading ? "Uploading..." : "+ Upload Document"}
      </button>
      {uploadError && (
        <div className="text-xs text-red-600 mt-1">{uploadError}</div>
      )}
    </div>
  );
}