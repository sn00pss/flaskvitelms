import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function UserLoanHistoryTimeline({ userId }) {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoans = async () => {
      setLoading(true);
      try {
        const res = await loanService.getMyLoans();
        setLoans(res || []);
      } catch {
        setLoans([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, [userId]);

  if (loading) return <div>Loading loan history...</div>;
  if (!loans.length) return <div>No loan history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan History Timeline</h2>
      <ul className="timeline">
        {loans.map((loan) => (
          <li key={loan.id} className="mb-2">
            <div>
              <span className="font-semibold">Loan #{loan.id}</span> &mdash; $
              {loan.amount} &mdash; {loan.status}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(loan.created_at).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanHistoryTimeline;
