import React, { useEffect } from "react";
import { useLoanContext } from "../../context/LoanContext";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";

function LoanPage() {
  const { loans, loading, error, fetchLoans } = useLoanContext();
  const { user, loading: userLoading } = useAuth();

  useEffect(() => {
    if (!userLoading && user) {
      fetchLoans();
    }
  }, [user, userLoading, fetchLoans]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-3xl font-bold text-red-700 mb-6">My Loans</h1>
        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
        {loading || userLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            {loans.length === 0 && !error ? (
              <p className="text-gray-600 text-center py-4">You have no loans to display.</p>
            ) : (
              <table className="min-w-full bg-white border border-red-200 shadow-sm rounded-lg overflow-hidden">
                <thead className="bg-linear-to-r from-red-300 to-red-400 text-white">
                  <tr>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold">Amount</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold">Interest Rate</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold">Term (Months)</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan, index) => (
                    <tr
                      key={loan.id}
                      className={index % 2 === 0 ? "bg-white" : "bg-red-50"}
                    >
                      <td className="px-4 py-2 border-b border-red-100">
                        <span className="font-semibold text-red-700">${loan.amount?.toFixed(2) || 'N/A'}</span>
                      </td>
                      <td className="px-4 py-2 border-b border-red-100">{loan.interest_rate}%</td>
                      <td className="px-4 py-2 border-b border-red-100">{loan.term_months}</td>
                      <td className="px-4 py-2 border-b border-red-100">{loan.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default LoanPage;