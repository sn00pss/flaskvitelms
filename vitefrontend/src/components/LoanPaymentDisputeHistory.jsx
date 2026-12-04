import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentDisputeHistory({ paymentId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/payments/${paymentId}/dispute-history`);
        setHistory(res.history || []);
      } catch {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    if (paymentId) fetchHistory();
  }, [paymentId]);

  if (loading) return <div>Loading dispute history...</div>;
  if (!history.length) return <div>No dispute history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Payment Dispute History</h2>
      <ul>
        {history.map((item, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">Reason:</span> {item.reason}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(item.date).toLocaleString()}
            </div>
            {item.status && (
              <div className="text-xs text-gray-600">Status: {item.status}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LoanPaymentDisputeHistory;
