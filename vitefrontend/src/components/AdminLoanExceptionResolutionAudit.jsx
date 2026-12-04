import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionResolutionAudit({ exceptionId }) {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAudit = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/exceptions/${exceptionId}/resolution-audit`,
        );
        setAudit(res.audit || []);
      } catch {
        setAudit([]);
      } finally {
        setLoading(false);
      }
    };
    if (exceptionId) fetchAudit();
  }, [exceptionId]);

  if (loading) return <div>Loading resolution audit...</div>;
  if (!audit.length) return <div>No resolution audit found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Resolution Audit</h2>
      <ul>
        {audit.map((item, idx) => (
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

export default AdminLoanExceptionResolutionAudit;
