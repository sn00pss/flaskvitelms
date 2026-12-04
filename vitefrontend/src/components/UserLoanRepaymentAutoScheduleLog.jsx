import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleLog({ userId }) {
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLog = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/auto-schedule-log`);
        setLog(res.log || []);
      } catch {
        setLog([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLog();
  }, [userId]);

  if (loading) return <div>Loading auto-schedule log...</div>;
  if (!log.length) return <div>No auto-schedule log found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Auto Repayment Schedule Log</h2>
      <ul>
        {log.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">Day:</span> {item.repay_day}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(item.date).toLocaleString()}
            </div>
            {item.status && (
              <div className="text-xs text-gray-600">Status: {item.status}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleLog;
