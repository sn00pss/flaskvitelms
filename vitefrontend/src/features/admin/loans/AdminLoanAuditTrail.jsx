import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function AdminLoanAuditTrail({ loanId }) {
  const [trail, setTrail] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/audit-trail`);
        setTrail(res.trail || []);
      } catch {
        setTrail([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchTrail();
  }, [loanId]);

  if (loading) return <div>Loading audit trail...</div>;
  if (!trail.length) return <div>No audit trail found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Audit Trail</h2>
      <ul>
        {trail.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{item.action}</span> by{" "}
              {item.user_name || item.user_id}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(item.date).toLocaleString()}
            </div>
            {item.details && (
              <div className="text-xs text-gray-600">{item.details}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminLoanAuditTrail;
