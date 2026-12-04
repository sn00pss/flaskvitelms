import React, { useState } from "react";

function UserLoanRepaymentAutoScheduleSettings({ enabled, repayDay, onSave }) {
  const [autoEnabled, setAutoEnabled] = useState(enabled ?? false);
  const [day, setDay] = useState(repayDay ?? 1);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ autoEnabled, day });
    setMessage("Auto-schedule settings saved!");
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Settings
      </h2>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={autoEnabled}
          onChange={(e) => setAutoEnabled(e.target.checked)}
          className="mr-2"
        />
        Enable Auto Repayment
      </label>
      <label className="block mb-2 mt-4">Repayment Day of Month</label>
      <input
        type="number"
        min="1"
        max="28"
        value={day}
        onChange={(e) => setDay(Number(e.target.value))}
        className="border p-2 w-full mb-4"
        required
        disabled={!autoEnabled}
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </form>
  );
}

export default UserLoanRepaymentAutoScheduleSettings;
