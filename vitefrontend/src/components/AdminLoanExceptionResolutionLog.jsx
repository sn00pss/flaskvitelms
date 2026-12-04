import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionResolutionLog({ exceptionId }) {
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLog = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/exceptions/${exceptionId}/resolution-log`);
        setLog(res.log || []);
      } catch {
        setLog([]);
      } finally {
        setLoading(false);
      }
    };
    if (exceptionId) fetchLog();
  }, [exceptionId]);

  if (loading) return <div>Loading resolution log...</div>;
  if (!log.length) return <div>No resolution log found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Resolution Log</h2>
      <ul>
        {log.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{item.action}</span> by{" "}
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

export default AdminLoanExceptionResolutionLog;
