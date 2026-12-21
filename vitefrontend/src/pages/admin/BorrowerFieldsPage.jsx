// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\admin\BorrowerFieldsPage.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import borrowerService from "../../services/borrowerService";

const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Textarea" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select (dropdown)" },
  { value: "boolean", label: "Yes/No" },
];

const EMPTY = {
  label: "",
  key: "",
  field_type: "text",
  required: false,
  options: "",
  order: 0,
  is_active: true,
  placeholder: "",
};

export default function BorrowerFieldsPage() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchFields = async () => {
    setLoading(true);
    setError("");
    try {
      const list = await borrowerService.listFields();
      setFields(list);
    } catch (err) {
      setError(err?.message || "Failed to load fields");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);

  const startCreate = () => {
    setEditing("new");
    setForm(EMPTY);
  };

  const startEdit = (field) => {
    setEditing(field.id);
    setForm({
      label: field.label,
      key: field.key,
      field_type: field.field_type,
      required: field.required,
      options: field.options ? JSON.stringify(field.options) : "",
      order: field.order,
      is_active: field.is_active,
      placeholder: field.placeholder || "",
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(EMPTY);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    let payload = { ...form };
    if (payload.field_type === "select" && payload.options) {
      try {
        payload.options = JSON.parse(payload.options);
      } catch {
        setError("Options must be valid JSON array, e.g. [\"A\",\"B\",\"C\"]");
        setSaving(false);
        return;
      }
    } else {
      payload.options = null;
    }

    try {
      if (editing === "new") {
        await borrowerService.createField(payload);
      } else {
        // Key can't change on update (unique identifier)
        delete payload.key;
        await borrowerService.updateField(editing, payload);
      }
      cancelEdit();
      fetchFields();
    } catch (err) {
      setError(err?.message || "Failed to save field");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (field) => {
    if (!confirm(`Delete field "${field.label}"? All borrower values for this field will be lost.`)) return;
    try {
      await borrowerService.deleteField(field.id);
      fetchFields();
    } catch (err) {
      setError(err?.message || "Failed to delete");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-4">
          <Link to="/admin" className="text-red-600 hover:text-red-800 font-medium">
            ← Back to Admin
          </Link>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-red-700">Borrower Custom Fields</h1>
            <p className="text-gray-600 text-sm mt-1">
              Define custom fields that apply to all borrowers. Values are set per borrower.
            </p>
          </div>
          <button
            onClick={startCreate}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium"
          >
            + New Field
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {editing && (
          <form onSubmit={handleSave} className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="font-bold text-red-700 mb-3">
              {editing === "new" ? "New Field" : `Edit Field #${editing}`}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-sm font-medium mb-1">Label *</label>
                <input
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g. Spouse Name"
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Key * (snake_case)</label>
                <input
                  type="text"
                  value={form.key}
                  onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") })}
                  placeholder="spouse_name"
                  className="w-full p-2 border rounded"
                  disabled={editing !== "new"}
                  required
                />
                {editing !== "new" && (
                  <p className="text-xs text-gray-500 mt-1">Key can't be changed after creation.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="block text-sm font-medium mb-1">Type *</label>
                <select
                  value={form.field_type}
                  onChange={(e) => setForm({ ...form, field_type: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Order</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: parseInt(e.target.value || "0", 10) })}
                  className="w-full p-2 border rounded"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.required}
                    onChange={(e) => setForm({ ...form, required: e.target.checked })}
                  />
                  Required
                </label>
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Placeholder (optional)</label>
              <input
                type="text"
                value={form.placeholder}
                onChange={(e) => setForm({ ...form, placeholder: e.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>

            {form.field_type === "select" && (
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">
                  Options (JSON array) *
                </label>
                <textarea
                  value={form.options}
                  onChange={(e) => setForm({ ...form, options: e.target.value })}
                  placeholder='["Option A", "Option B", "Option C"]'
                  rows="3"
                  className="w-full p-2 border rounded font-mono text-sm"
                />
              </div>
            )}

            <div className="flex items-center gap-2 mb-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Active (shown on borrower forms)
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium disabled:opacity-50"
                disabled={saving}
              >
                {saving ? "Saving..." : editing === "new" ? "Create" : "Save"}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-gray-500 p-4">Loading fields...</div>
        ) : fields.length === 0 ? (
          <div className="text-gray-500 text-center py-8 bg-gray-50 rounded">
            No custom fields defined yet. Click "+ New Field" to add one.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-red-100 text-red-900">
              <tr>
                <th className="p-2 text-left">Order</th>
                <th className="p-2 text-left">Label</th>
                <th className="p-2 text-left">Key</th>
                <th className="p-2 text-left">Type</th>
                <th className="p-2 text-center">Required</th>
                <th className="p-2 text-center">Active</th>
                <th className="p-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((f) => (
                <tr key={f.id} className="border-b border-gray-100 hover:bg-red-50">
                  <td className="p-2">{f.order}</td>
                  <td className="p-2 font-medium">{f.label}</td>
                  <td className="p-2 font-mono text-xs">{f.key}</td>
                  <td className="p-2">{f.field_type}</td>
                  <td className="p-2 text-center">
                    {f.required ? "✓" : "—"}
                  </td>
                  <td className="p-2 text-center">
                    {f.is_active ? "✓" : "—"}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => startEdit(f)}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(f)}
                      className="text-red-600 hover:text-red-800"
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
    </div>
  );
}