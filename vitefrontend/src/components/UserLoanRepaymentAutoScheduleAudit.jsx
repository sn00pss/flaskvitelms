import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleAudit({ userId }) {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAudit = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/auto-schedule-audit`);
        setAudit(res.audit || []);
      } catch {
        setAudit([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAudit();
  }, [userId]);

  if (loading) return <div>Loading auto-schedule audit...</div>;
  if (!audit.length) return <div>No auto-schedule audit found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Auto Repayment Schedule Audit</h2>
      <ul>
        {audit.map((item, idx) => (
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
            {item.notes && (
              <div className="text-xs text-gray-600">{item.notes}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleAudit;
