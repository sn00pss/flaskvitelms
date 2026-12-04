import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanDocumentAudit({ loanId }) {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAudit = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/document-audit`);
        setAudit(res.audit || []);
      } catch {
        setAudit([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchAudit();
  }, [loanId]);

  if (loading) return <div>Loading document audit...</div>;
  if (!audit.length) return <div>No document audit records found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Document Audit Trail</h2>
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
            {item.document_name && (
              <div className="text-xs text-gray-600">
                Document: {item.document_name}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminLoanDocumentAudit;
