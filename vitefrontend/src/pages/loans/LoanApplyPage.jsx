// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\loans\LoanApplyPage.jsx
import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import borrowerService from "../../services/borrowerService";
import loanService from "../../services/loanService";

export default function LoanApplyPage() {
  const [searchParams] = useSearchParams();
  const borrowerIdParam = searchParams.get("borrower");
  const navigate = useNavigate();

  const [borrower, setBorrower] = useState(null);
  const [loading, setLoading] = useState(Boolean(borrowerIdParam));
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    amount: "",
    interest_rate: "",
    term_months: "",
    purpose: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Load borrower if `?borrower=X` is in the URL
  useEffect(() => {
    if (!borrowerIdParam) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const b = await borrowerService.get(borrowerIdParam);
        setBorrower(b);
      } catch (err) {
        setError(err?.message || "Failed to load borrower");
      } finally {
        setLoading(false);
      }
    })();
  }, [borrowerIdParam]);

  const validate = () => {
    const e = {};
    const amount = parseFloat(form.amount);
    const rate = parseFloat(form.interest_rate);
    const term = parseInt(form.term_months, 10);

    if (!form.amount || amount < 1000 || amount > 100000) {
      e.amount = "Amount must be between ₱1,000 and ₱100,000";
    }
    if (!form.interest_rate || rate < 0 || rate > 100) {
      e.interest_rate = "Interest rate must be between 0 and 100";
    }
    if (!form.term_months || term < 1 || term > 60) {
      e.term_months = "Term must be between 1 and 60 months";
    }
    if (form.purpose && form.purpose.length > 255) {
      e.purpose = "Purpose cannot exceed 255 characters";
    }
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        amount: parseFloat(form.amount),
        interest_rate: parseFloat(form.interest_rate),
        term_months: parseInt(form.term_months, 10),
        purpose: form.purpose || null,
      };
      if (borrower) payload.borrower_id = borrower.id;

      const loan = await loanService.addLoan(payload);
      const newId = loan?.id;
      navigate(newId ? `/loans/${newId}` : "/loans", { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to submit loan application");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-gray-500">Loading...</div>;
  }

  // Check if borrower is restricted — block the form
  if (borrower && (borrower.is_restricted || borrower.is_active === false)) {
    const reason = !borrower.is_active
      ? "Borrower is inactive"
      : borrower.restriction_reason || "Borrower is restricted";
    return (
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-red-700 mb-4">Cannot Apply for Loan</h1>
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-6">
            {reason}
          </div>
          <Link to={`/borrowers/${borrower.id}`} className="text-red-600 hover:text-red-800 font-medium">
            ← Back to Borrower
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-2xl mx-auto">
        <Link to={borrower ? `/borrowers/${borrower.id}` : "/borrowers"} className="text-red-600 hover:text-red-800 font-medium inline-block mb-4">
          ← Back{borrower ? " to Borrower" : " to Borrowers"}
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-red-700 mb-6">Apply for a Loan</h1>

          {borrower && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 border-l-4 border-red-600">
              <div className="text-sm text-gray-600 mb-1">Applying for</div>
              <div className="font-bold text-gray-900">{borrower.display_name}</div>
              <div className="text-sm text-gray-600 font-mono">{borrower.borrower_number}</div>
              <div className="text-sm text-gray-600">{borrower.mobile || "—"} · {borrower.email || "—"}</div>
            </div>
          )}

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Amount (₱) *</label>
              <input
                type="number"
                min="1000"
                max="100000"
                step="100"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full p-2 border rounded"
                placeholder="50000"
                required
              />
              {fieldErrors.amount && <p className="text-red-500 text-xs mt-1">{fieldErrors.amount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Interest Rate (% annual) *</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={form.interest_rate}
                onChange={(e) => setForm({ ...form, interest_rate: e.target.value })}
                className="w-full p-2 border rounded"
                placeholder="5"
                required
              />
              {fieldErrors.interest_rate && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.interest_rate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Term (months) *</label>
              <input
                type="number"
                min="1"
                max="60"
                value={form.term_months}
                onChange={(e) => setForm({ ...form, term_months: e.target.value })}
                className="w-full p-2 border rounded"
                placeholder="18"
                required
              />
              {fieldErrors.term_months && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.term_months}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Purpose (optional)</label>
              <textarea
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="w-full p-2 border rounded"
                placeholder="What is this loan for?"
                rows="3"
                maxLength="255"
              />
              {fieldErrors.purpose && <p className="text-red-500 text-xs mt-1">{fieldErrors.purpose}</p>}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(borrower ? `/borrowers/${borrower.id}` : "/borrowers")}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded font-medium"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded font-medium disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}