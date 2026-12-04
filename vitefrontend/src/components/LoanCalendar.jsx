import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function LoanCalendar({ userId }) {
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

  if (loading) return <div>Loading calendar...</div>;
  if (!loans.length) return <div>No loans to display.</div>;

  // For simplicity, show a list of due dates
  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Due Dates</h2>
      <ul>
        {loans.map((loan) => (
          <li key={loan.id} className="mb-2">
            <span className="font-semibold">Loan #{loan.id}:</span>
            <span className="ml-2">
              {loan.term_months
                ? `Due in ${loan.term_months} months`
                : "No term set"}
            </span>
            <span className="ml-2 text-xs text-gray-500">
              Created: {new Date(loan.created_at).toLocaleDateString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LoanCalendar;
