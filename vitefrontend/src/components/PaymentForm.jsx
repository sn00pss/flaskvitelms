import React, { useState } from "react";
import paymentService from "../services/paymentService";

const PAYMENT_METHODS = [
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "gcash", label: "GCash" },
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
];

/**
 * Modal form to create a payment via POST /api/payments
 *
 * Props:
 *   loanId: number — the loan to pay
 *   defaultAmount: number — optional pre-filled amount (e.g. next due)
 *   onClose: () => void
 *   onSuccess: (payment) => void
 */
function PaymentForm({ loanId, defaultAmount, onClose, onSuccess }) {
  const [amount, setAmount] = useState(
    defaultAmount ? defaultAmount.toFixed(2) : ""
  );
  const [method, setMethod] = useState("bank_transfer");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum < 10) {
      setError("Amount must be at least ₱10");
      return;
    }

    setSubmitting(true);
    try {
      const payment = await paymentService.makePayment(loanId, {
        amount: amountNum,
        method,
      });
      setSuccess(payment);
      // Give user 1.5s to see the success message before closing
      setTimeout(() => {
        if (onSuccess) onSuccess(payment);
        if (onClose) onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || "Failed to create payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-red-600 mb-4">
          Make a Payment
        </h2>

        {success ? (
          <div className="bg-green-50 border border-green-300 rounded p-4 text-center">
            <div className="text-green-700 text-lg font-bold mb-2">
              ✓ Payment Recorded
            </div>
            <div className="text-sm text-gray-700 mb-1">
              Transaction Reference:
            </div>
            <div className="font-mono text-red-700 text-lg font-bold">
              {success.transaction_reference}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              Amount: ₱{Number(success.amount).toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Status: {success.status}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-100 text-red-700 p-3 rounded text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">
                Amount (₱)
              </label>
              <input
                type="number"
                min="10"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-2 border rounded"
                placeholder="1000.00"
                required
                disabled={submitting}
              />
              <p className="text-xs text-gray-500 mt-1">Minimum ₱10</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Payment Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full p-2 border rounded"
                disabled={submitting}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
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
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded font-medium disabled:opacity-50"
                disabled={submitting}
              >
                {submitting ? "Processing..." : "Submit Payment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default PaymentForm;