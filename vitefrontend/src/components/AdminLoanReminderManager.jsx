import React, { useState } from "react";

function AdminLoanReminderManager({ loanId, onRemindersUpdated }) {
  const [daysBefore, setDaysBefore] = useState(3);
  const [message, setMessage] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    // Simulate API call
    setMessage(`Reminder set for ${daysBefore} day(s) before due date.`);
    if (onRemindersUpdated) onRemindersUpdated(daysBefore);
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSave}
    >
      <h2 className="text-lg font-bold mb-2">Manage Loan Reminders</h2>
      <label className="block mb-2">Days Before Due Date</label>
      <input
        type="number"
        min="1"
        max="30"
        value={daysBefore}
        onChange={(e) => setDaysBefore(Number(e.target.value))}
        className="border p-2 w-full mb-4"
        required
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save Reminder
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </form>
  );
}

export default AdminLoanReminderManager;
