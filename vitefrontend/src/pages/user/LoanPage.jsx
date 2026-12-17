import React, { useEffect } from "react";
import { Link } from "react-router-dom";   // ← ADD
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
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-4xl bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-3xl font-bold text-red-700 mb-6">My Loans</h1>
        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
        {loading || userLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            {loans.length === 0 && !error ? (
              <p className="text-gray-600 text-center py-4">
                You have no loans to display.
              </p>
            ) : (
              <table className="min-w-full bg-white border border-red-200 shadow-sm rounded-lg overflow-hidden">
                <thead className="bg-red-100 text-red-900">
                  <tr>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-left">#</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-left">Amount</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-left">Interest Rate</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-left">Term (Months)</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-left">Status</th>
                    <th className="px-4 py-2 border-b border-red-200 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan, index) => (
                    <tr
                      key={loan.id}
                      className={index % 2 === 0 ? "bg-white" : "bg-red-50"}
                    >
                      <td className="px-4 py-2 border-b border-red-100 font-medium">
                        {loan.id}
                      </td>
                      <td className="px-4 py-2 border-b border-red-100">
                        <span className="font-semibold text-red-700">
                          ₱{Number(loan.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-2 border-b border-red-100">
                        {loan.interest_rate}%
                      </td>
                      <td className="px-4 py-2 border-b border-red-100">
                        {loan.term_months}
                      </td>
                      <td className="px-4 py-2 border-b border-red-100">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                            loan.status === "approved"
                              ? "bg-blue-100 text-blue-800"
                              : loan.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : loan.status === "paid"
                              ? "bg-green-100 text-green-800"
                              : loan.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="px-4 py-2 border-b border-red-100 text-right">
                        <Link
                          to={`/loans/${loan.id}`}
                          className="inline-block bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium"
                        >
                          View Details →
                        </Link>
                      </td>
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