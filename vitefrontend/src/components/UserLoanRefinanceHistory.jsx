import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function UserLoanRefinanceHistory({ userId }) {
  const [refinances, setRefinances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRefinances = async () => {
      setLoading(true);
      try {
        const loans = await loanService.getMyLoans();
        const allRefinances = [];
        (loans || []).forEach((loan) => {
          (loan.refinances || []).forEach((ref) => {
            allRefinances.push({
              ...ref,
              loanId: loan.id,
            });
          });
        });
        setRefinances(allRefinances);
      } catch {
        setRefinances([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRefinances();
  }, [userId]);

  if (loading) return <div>Loading refinance history...</div>;
  if (!refinances.length) return <div>No refinance history found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Refinance History</h2>
      <ul>
        {refinances.map((ref, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">Loan #{ref.loanId}</span>{" "}
              refinanced to ${ref.new_amount} at {ref.new_interest_rate}% for{" "}
              {ref.new_term_months} months
            </div>
            <div className="text-xs text-gray-400">
              {new Date(ref.created_at).toLocaleString()}
            </div>
            {ref.status && (
              <div className="text-xs text-gray-600">Status: {ref.status}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanRefinanceHistory;
