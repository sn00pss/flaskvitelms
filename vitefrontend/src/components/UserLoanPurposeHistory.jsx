import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function UserLoanPurposeHistory({ userId }) {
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

  if (loading) return <div>Loading loan purposes...</div>;
  if (!loans.length) return <div>No loan history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Purpose History</h2>
      <ul>
        {loans.map((loan) => (
          <li key={loan.id} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">Loan #{loan.id}:</span>{" "}
              {loan.purpose}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(loan.created_at).toLocaleDateString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanPurposeHistory;
