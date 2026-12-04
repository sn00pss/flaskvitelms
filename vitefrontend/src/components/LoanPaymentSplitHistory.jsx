import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentSplitHistory({ loanId }) {
  const [splits, setSplits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSplits = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/loans/${loanId}/payment-split-history`);
        setSplits(res.splits || []);
      } catch {
        setSplits([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchSplits();
  }, [loanId]);

  if (loading) return <div>Loading split history...</div>;
  if (!splits.length) return <div>No payment split history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Payment Split History</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Date</th>
            <th>Principal</th>
            <th>Interest</th>
            <th>Fees</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {splits.map((s, idx) => (
            <tr key={idx}>
              <td>{new Date(s.date).toLocaleDateString()}</td>
              <td>${s.principal}</td>
              <td>${s.interest}</td>
              <td>${s.fees}</td>
              <td>${s.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LoanPaymentSplitHistory;
