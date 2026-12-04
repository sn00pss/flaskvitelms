import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function AdminLoanStatusSummary() {
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        console.debug("Fetching all loans for admin summary");
        const loans = await loanService.getLoans({}, true);
        const counts = loans.reduce((acc, loan) => {
          acc[loan.status] = (acc[loan.status] || 0) + 1;
          return acc;
        }, {});
        setSummary(counts);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching loans:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="bg-white rounded shadow p-4 mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Status Summary</h2>
      {error && <div className="text-red-500 mb-4">{error}</div>}
      {loading ? (
        <div>Loading loan status summary...</div>
      ) : Object.keys(summary).length > 0 ? (
        <div className="flex gap-4">
          {Object.entries(summary).map(([status, count]) => (
            <div key={status} className="flex flex-col items-center">
              <span className="font-bold text-xl">{count}</span>
              <span className="text-xs text-gray-600 capitalize">{status}</span>
            </div>
          ))}
        </div>
      ) : (
        <p>No loans found.</p>
      )}
    </div>
  );
}

export default AdminLoanStatusSummary;