import React, { useState } from "react";
import loanService from "../services/loanService";

function PaymentForm({ loanId, onPaymentSuccess }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("credit_card");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await loanService.makePayment(loanId, { amount, method });
      setMessage("Payment successful!");
      setAmount("");
      if (onPaymentSuccess) onPaymentSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="p-4 bg-white rounded shadow max-w-md"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Make a Payment</h2>
      <label className="block mb-2">Amount</label>
      <input
        type="number"
        min="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Method</label>
      <select
        value={method}
        onChange={(e) => setMethod(e.target.value)}
        className="border p-2 w-full mb-4"
      >
        <option value="credit_card">Credit Card</option>
        <option value="bank_transfer">Bank Transfer</option>
        <option value="debit_card">Debit Card</option>
      </select>
      <button
        type="submit"
        className="bg-green-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Processing..." : "Pay"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default PaymentForm;
