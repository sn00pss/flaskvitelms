import React, { useState } from "react";

function LoanRepaymentReminderScheduler({ defaultDays = 3, onSchedule }) {
  const [daysBefore, setDaysBefore] = useState(defaultDays);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSchedule) onSchedule(daysBefore);
    setMessage(`Reminders will be sent ${daysBefore} day(s) before due date.`);
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Repayment Reminder Scheduler</h2>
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
        Schedule Reminder
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </form>
  );
}

export default LoanRepaymentReminderScheduler;
