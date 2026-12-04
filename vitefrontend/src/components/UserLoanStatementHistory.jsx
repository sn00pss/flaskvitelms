import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanStatementHistory({ loanId }) {
  const [statements, setStatements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatements = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/statements`);
        setStatements(res.statements || []);
      } catch {
        setStatements([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchStatements();
  }, [loanId]);

  if (loading) return <div>Loading statement history...</div>;
  if (!statements.length) return <div>No statements found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Statement History</h2>
      <ul>
        {statements.map((s, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">Period:</span> {s.period}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(s.generated_at).toLocaleString()}
            </div>
            {s.url && (
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                Download
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanStatementHistory;
