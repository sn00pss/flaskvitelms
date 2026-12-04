import React, { useState } from "react";

function AdminLoanBulkReminderSender({ loanIds = [], onSent }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendReminders = async () => {
    setLoading(true);
    setMessage("");
    // Simulate API call
    await new Promise((res) => setTimeout(res, 1000));
    setMessage(`Reminders sent for ${loanIds.length} loan(s).`);
    setLoading(false);
    if (onSent) onSent();
  };

  if (!loanIds.length) return null;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Bulk Reminder Sender</h2>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={handleSendReminders}
        disabled={loading}
      >
        {loading ? "Sending..." : `Send Reminders (${loanIds.length})`}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </div>
  );
}

export default AdminLoanBulkReminderSender;
