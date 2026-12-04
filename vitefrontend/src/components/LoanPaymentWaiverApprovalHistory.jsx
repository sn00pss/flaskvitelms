import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalHistory({ waiverId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/waivers/${waiverId}/approval-history`);
        setHistory(res.history || []);
      } catch {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    if (waiverId) fetchHistory();
  }, [waiverId]);

  if (loading) return <div>Loading approval history...</div>;
  if (!history.length) return <div>No approval history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Waiver Approval History</h2>
      <ul>
        {history.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{item.decision}</span> by{" "}
              {item.user_name || item.user_id}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(item.date).toLocaleString()}
            </div>
            {item.notes && (
              <div className="text-xs text-gray-600">{item.notes}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LoanPaymentWaiverApprovalHistory;
