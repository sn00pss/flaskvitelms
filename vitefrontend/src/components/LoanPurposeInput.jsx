import React from "react";

function LoanPurposeInput({ value, onChange }) {
  return (
    <div className="mb-4">
      <label className="block mb-2 font-semibold">Loan Purpose</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-2 w-full rounded"
        rows={3}
        placeholder="Describe the purpose of your loan..."
        required
      />
    </div>
  );
}

export default LoanPurposeInput;
