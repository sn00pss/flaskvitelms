import React, { useState } from "react";

function UserLoanRepaymentReminderSettings({ enabled, daysBefore, onSave }) {
  const [reminderEnabled, setReminderEnabled] = useState(enabled ?? true);
  const [days, setDays] = useState(daysBefore ?? 3);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ reminderEnabled, days });
    setMessage("Reminder settings saved!");
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Repayment Reminder Settings</h2>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={reminderEnabled}
          onChange={(e) => setReminderEnabled(e.target.checked)}
          className="mr-2"
        />
        Enable Repayment Reminders
      </label>
      <label className="block mb-2 mt-4">Days Before Due Date</label>
      <input
        type="number"
        min="1"
        max="30"
        value={days}
        onChange={(e) => setDays(Number(e.target.value))}
        className="border p-2 w-full mb-4"
        required
        disabled={!reminderEnabled}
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

export default UserLoanRepaymentReminderSettings;
