import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionResolutionHistory({ exceptionId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/exceptions/${exceptionId}/resolution-history`,
        );
        setHistory(res.history || []);
      } catch {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    if (exceptionId) fetchHistory();
  }, [exceptionId]);

  if (loading) return <div>Loading resolution history...</div>;
  if (!history.length) return <div>No resolution history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Resolution History</h2>
      <ul>
        {history.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{item.resolution}</span> by{" "}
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

export default AdminLoanExceptionResolutionHistory;
