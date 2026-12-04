import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function AuditLogTable() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/audit-log");
        setLogs(res.logs || []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  if (loading) return <div>Loading audit logs...</div>;
  if (!logs.length) return <div>No audit logs found.</div>;

  return (
    <table className="min-w-full border mt-4">
      <thead>
        <tr>
          <th>ID</th>
          <th>User</th>
          <th>Action</th>
          <th>Resource</th>
          <th>Details</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        {logs.map((log) => (
          <tr key={log.id}>
            <td>{log.id}</td>
            <td>{log.user_id}</td>
            <td>{log.action}</td>
            <td>
              {log.resource_type} #{log.resource_id}
            </td>
            <td>{log.details}</td>
            <td>{new Date(log.created_at).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default AuditLogTable;
