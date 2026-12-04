import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanStatusTimeline({ loanId }) {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/status-timeline`);
        setTimeline(res.timeline || []);
      } catch {
        setTimeline([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchTimeline();
  }, [loanId]);

  if (loading) return <div>Loading status timeline...</div>;
  if (!timeline.length) return <div>No status history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Status Timeline</h2>
      <ul>
        {timeline.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{item.status}</span> by{" "}
              {item.user_name || item.user_id}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(item.date).toLocaleString()}
            </div>
            {item.comment && (
              <div className="text-xs text-gray-600">{item.comment}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminLoanStatusTimeline;
