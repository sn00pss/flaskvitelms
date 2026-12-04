import React, { useState } from "react";

const plans = [
  { label: "Monthly", value: "monthly" },
  { label: "Bi-Weekly", value: "biweekly" },
  { label: "Weekly", value: "weekly" },
];

function UserLoanPaymentPlanSelector({ currentPlan, onChange }) {
  const [selected, setSelected] = useState(currentPlan || plans[0].value);

  const handleChange = (e) => {
    setSelected(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Select Payment Plan</h2>
      <select
        value={selected}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      >
        {plans.map((plan) => (
          <option key={plan.value} value={plan.value}>
            {plan.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default UserLoanPaymentPlanSelector;
