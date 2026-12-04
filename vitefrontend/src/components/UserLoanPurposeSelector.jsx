import React, { useState } from "react";

const purposes = [
  "Home Improvement",
  "Debt Consolidation",
  "Education",
  "Medical Expenses",
  "Business",
  "Other",
];

function UserLoanPurposeSelector({ value, onChange }) {
  const [selected, setSelected] = useState(value || purposes[0]);

  const handleChange = (e) => {
    setSelected(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  return (
    <div className="mb-4">
      <label className="block mb-2 font-semibold">Loan Purpose</label>
      <select
        value={selected}
        onChange={handleChange}
        className="border p-2 w-full rounded"
        required
      >
        {purposes.map((purpose) => (
          <option key={purpose} value={purpose}>
            {purpose}
          </option>
        ))}
      </select>
    </div>
  );
}

export default UserLoanPurposeSelector;
