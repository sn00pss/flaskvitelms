import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserActivityTimeline({ userId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/audit-log");
        setLogs((res.logs || []).filter((log) => log.user_id === userId));
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchLogs();
  }, [userId]);

  if (loading) return <div>Loading activity...</div>;
  if (!logs.length) return <div>No activity found for this user.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">User Activity Timeline</h2>
      <ul className="timeline">
        {logs.map((log) => (
          <li key={log.id} className="mb-2">
            <div>
              <span className="font-semibold">{log.action}</span> on{" "}
              {log.resource_type} #{log.resource_id}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(log.created_at).toLocaleString()}
            </div>
            {log.details && (
              <div className="text-xs text-gray-600">{log.details}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserActivityTimeline;
