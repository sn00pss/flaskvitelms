import React, { useState } from "react";
import { useLoanContext } from "../context/LoanContext";

const LoanApplicationForm = ({ onClose, onSuccess, borrowerId = null }) => {
  const { fetchLoans } = useLoanContext();
  const [formData, setFormData] = useState({
    amount: "",
    interest_rate: "",
    term_months: "",
    purpose: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const validate = () => {
    const e = {};
    const amount = parseFloat(formData.amount);
    const rate = parseFloat(formData.interest_rate);
    const term = parseInt(formData.term_months, 10);

    if (!formData.amount || amount < 1000 || amount > 100000) {
      e.amount = "Amount must be between ₱1,000 and ₱100,000";
    }
    if (!formData.interest_rate || rate < 0 || rate > 100) {
      e.interest_rate = "Interest rate must be between 0 and 100";
    }
    if (!formData.term_months || term < 1 || term > 60) {
      e.term_months = "Term must be between 1 and 60 months";
    }
    if (formData.purpose && formData.purpose.length > 255) {
      e.purpose = "Purpose cannot exceed 255 characters";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      // Dynamic import to avoid issues if this gets reused
      const { default: loanService } = await import("../services/loanService");
      await loanService.addLoan({
        amount: parseFloat(formData.amount),
        interest_rate: parseFloat(formData.interest_rate),
        term_months: parseInt(formData.term_months, 10),
        purpose: formData.purpose || null,
        ...(borrowerId ? { borrower_id: borrowerId } : {}),
      });

      // Refresh loans list
      await fetchLoans();

      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (err) {
      setServerError(err.message || "Failed to submit loan application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Apply for a Loan</h2>

        {serverError && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Amount (₱)</label>
            <input
              type="number"
              min="1000"
              max="100000"
              step="100"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="50000"
              required
            />
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Interest Rate (% annual)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={formData.interest_rate}
              onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="5"
              required
            />
            {errors.interest_rate && (
              <p className="text-red-500 text-xs mt-1">{errors.interest_rate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Term (months)</label>
            <input
              type="number"
              min="1"
              max="60"
              value={formData.term_months}
              onChange={(e) => setFormData({ ...formData, term_months: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="12"
              required
            />
            {errors.term_months && (
              <p className="text-red-500 text-xs mt-1">{errors.term_months}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Purpose (optional)</label>
            <textarea
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="What is this loan for?"
              rows="3"
              maxLength="255"
            />
            {errors.purpose && <p className="text-red-500 text-xs mt-1">{errors.purpose}</p>}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded font-medium"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded font-medium"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoanApplicationForm;