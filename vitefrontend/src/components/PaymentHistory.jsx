import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function PaymentHistory({ loanId }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      try {
        const res = await loanService.getPayments(loanId);
        setPayments(res);
      } catch {
        setPayments([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchPayments();
  }, [loanId]);

  if (loading) return <div>Loading payments...</div>;
  if (!payments.length) return <div>No payments found.</div>;

  return (
    <table className="min-w-full border mt-4">
      <thead>
        <tr>
          <th>ID</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Method</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        {payments.map((p) => (
          <tr key={p.id}>
            <td>{p.id}</td>
            <td>${p.amount}</td>
            <td>{p.status}</td>
            <td>{p.method}</td>
            <td>{new Date(p.created_at).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default PaymentHistory;
