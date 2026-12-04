import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentReminderLog({ loanId }) {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReminders = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/reminder-log`);
        setReminders(res.reminders || []);
      } catch {
        setReminders([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchReminders();
  }, [loanId]);

  if (loading) return <div>Loading reminder log...</div>;
  if (!reminders.length) return <div>No reminders sent for this loan.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Payment Reminder Log</h2>
      <ul>
        {reminders.map((rem, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{rem.type}</span> sent to{" "}
              {rem.recipient}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(rem.sent_at).toLocaleString()}
            </div>
            {rem.status && (
              <div className="text-xs text-gray-600">Status: {rem.status}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LoanPaymentReminderLog;
