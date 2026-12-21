// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\borrowers\BorrowerFormPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import borrowerService from "../../services/borrowerService";

const EMPTY = {
  first_name: "",
  last_name: "",
  business_name: "",
  date_of_birth: "",
  email: "",
  mobile: "",
  gender: "",
  title: "",
  description: "",
  address: "",
};

export default function BorrowerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY);
  const [nextNumber, setNextNumber] = useState("");
  const [currentNumber, setCurrentNumber] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldDefs, setFieldDefs] = useState([]);
  const [customFields, setCustomFields] = useState({});

  useEffect(() => {
    borrowerService.listFields().then(list => {
      setFieldDefs(list.filter(f => f.is_active));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isEdit) {
      (async () => {
        setLoading(true);
        try {
          const b = await borrowerService.get(id);
          setForm({
            first_name: b.first_name || "",
            last_name: b.last_name || "",
            business_name: b.business_name || "",
            date_of_birth: b.date_of_birth || "",
            email: b.email || "",
            mobile: b.mobile || "",
            gender: b.gender || "",
            title: b.title || "",
            description: b.description || "",
            address: b.address || "",
          });
          setCustomFields(b.custom_fields || {});
          setCurrentNumber(b.borrower_number || "");
        } catch (err) {
          setError(err?.message || "Failed to load borrower");
        } finally {
          setLoading(false);
        }
      })();
    } else {
      borrowerService.previewNumber().then(setNextNumber).catch(() => {});
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.first_name.trim() && !form.last_name.trim() && !form.business_name.trim()) {
      setError("At least first name, last name, or business name is required");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await borrowerService.update(id, { ...form, custom_fields: customFields });
        navigate(`/borrowers/${id}`);
      } else {
        const created = await borrowerService.create({ ...form, custom_fields: customFields });
        navigate(`/borrowers/${created.id}`);
      }
    } catch (err) {
      setError(err?.message || "Failed to save borrower");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-gray-500">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-4">
          <Link to={isEdit ? `/borrowers/${id}` : "/borrowers"} className="text-red-600 hover:text-red-800 font-medium">
            ← Back
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-red-700 mb-2">
          {isEdit ? "Edit Borrower" : "New Borrower"}
        </h1>

        <p className="text-sm text-gray-600 mb-6">
          {isEdit ? (
            <>Borrower #: <span className="font-mono">{currentNumber}</span></>
          ) : (
            <>Next borrower number will be: <span className="font-mono font-semibold">{nextNumber || "..."}</span></>
          )}
        </p>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <select name="title" value={form.title} onChange={handleChange} className="w-full p-2 border rounded">
                <option value="">—</option>
                <option value="Mr.">Mr.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Ms.">Ms.</option>
                <option value="Dr.">Dr.</option>
                <option value="Engr.">Engr.</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <input name="first_name" value={form.first_name} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <input name="last_name" value={form.last_name} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Business Name (optional)</label>
            <input name="business_name" value={form.business_name} onChange={handleChange} className="w-full p-2 border rounded" />
            <p className="text-xs text-gray-500 mt-1">Use for corporate borrowers. Individual name above is still optional.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Date of Birth</label>
              <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="w-full p-2 border rounded">
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mobile</label>
              <input name="mobile" value={form.mobile} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full p-2 border rounded" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} rows="2" className="w-full p-2 border rounded" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description (optional)</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows="3" className="w-full p-2 border rounded" />
          </div>

          {fieldDefs.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <h3 className="text-lg font-semibold text-red-700 mb-3">Custom Fields</h3>
              {fieldDefs.map(f => (
                <div key={f.id} className="mb-3">
                  <label className="block text-sm font-medium mb-1">
                    {f.label} {f.required && <span className="text-red-600">*</span>}
                  </label>
                  {f.field_type === "text" && (
                    <input
                      type="text"
                      value={customFields[f.key] || ""}
                      onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.value })}
                      placeholder={f.placeholder || ""}
                      className="w-full p-2 border rounded"
                      required={f.required}
                    />
                  )}
                  {f.field_type === "textarea" && (
                    <textarea
                      value={customFields[f.key] || ""}
                      onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.value })}
                      placeholder={f.placeholder || ""}
                      rows="3"
                      className="w-full p-2 border rounded"
                      required={f.required}
                    />
                  )}
                  {f.field_type === "number" && (
                    <input
                      type="number"
                      value={customFields[f.key] || ""}
                      onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.value })}
                      className="w-full p-2 border rounded"
                      required={f.required}
                    />
                  )}
                  {f.field_type === "date" && (
                    <input
                      type="date"
                      value={customFields[f.key] || ""}
                      onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.value })}
                      className="w-full p-2 border rounded"
                      required={f.required}
                    />
                  )}
                  {f.field_type === "select" && (
                    <select
                      value={customFields[f.key] || ""}
                      onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.value })}
                      className="w-full p-2 border rounded"
                      required={f.required}
                    >
                      <option value="">— Select —</option>
                      {(f.options || []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}
                  {f.field_type === "boolean" && (
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={customFields[f.key] === "true"}
                        onChange={(e) => setCustomFields({ ...customFields, [f.key]: e.target.checked ? "true" : "false" })}
                      />
                      Yes
                    </label>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link
              to={isEdit ? `/borrowers/${id}` : "/borrowers"}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded font-medium text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded font-medium disabled:opacity-50"
            >
              {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Borrower"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}