import React from "react";

function PaymentMethodSelector({ value, onChange }) {
  return (
    <div className="mb-4">
      <label className="block mb-2 font-semibold">Payment Method</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-2 w-full rounded"
        required
      >
        <option value="">Select a method</option>
        <option value="credit_card">Credit Card</option>
        <option value="bank_transfer">Bank Transfer</option>
        <option value="debit_card">Debit Card</option>
        <option value="mobile_money">Mobile Money</option>
        {/* Add more methods as needed */}
      </select>
    </div>
  );
}

export default PaymentMethodSelector;
