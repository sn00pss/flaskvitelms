import React, { useState } from "react";
import loanService from "../services/loanService";
import LoanPurposeInput from "./LoanPurposeInput";

function LoanRequestForm({ onLoanCreated }) {
  const [form, setForm] = useState({
    amount: "",
    interest_rate: "",
    term_months: "",
    purpose: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handlePurposeChange = (value) => setForm({ ...form, purpose: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await loanService.addLoan(form);
      setMessage("Loan request submitted!");
      setForm({ amount: "", interest_rate: "", term_months: "", purpose: "" });
      if (onLoanCreated) onLoanCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Request a Loan</h2>
      <label className="block mb-2">Amount</label>
      <input
        name="amount"
        type="number"
        min="1000"
        value={form.amount}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Interest Rate (%)</label>
      <input
        name="interest_rate"
        type="number"
        min="0"
        step="0.01"
        value={form.interest_rate}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Term (months)</label>
      <input
        name="term_months"
        type="number"
        min="1"
        max="60"
        value={form.term_months}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
        required
      />
      <LoanPurposeInput value={form.purpose} onChange={handlePurposeChange} />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default LoanRequestForm;
