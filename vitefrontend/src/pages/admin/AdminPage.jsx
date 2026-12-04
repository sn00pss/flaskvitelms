import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import loanService from "../../services/loanService";
import { useAuth } from "../../context/AuthContext";
import AdminDashboard from "../../features/admin/dashboard/AdminDashboard";
import AuditLogTable from "../../features/admin/audit/AuditLogTable";
import AdminUserTable from "../../features/admin/users/AdminUserTable";
import LoanPaymentWaiverApprovalRegionTrend from "../../components/LoanPaymentWaiverApprovalRegionTrend";
import LoanPaymentWaiverApprovalRegionHeatmap from "../../components/LoanPaymentWaiverApprovalRegionHeatmap";
import LoanPaymentWaiverApprovalRegionChart from "../../components/LoanPaymentWaiverApprovalRegionChart";
import LoanPaymentWaiverApprovalRegionTimeline from "../../components/LoanPaymentWaiverApprovalRegionTimeline";

function AdminPage() {
  const { user, loading } = useAuth();
  const [loans, setLoans] = useState([]);
  const [error, setError] = useState(null);
  const [newLoan, setNewLoan] = useState({
    amount: "",
    interest_rate: "",
    term_months: "",
  });

  useEffect(() => {
    if (!loading && user && user.role === "admin") {
      fetchLoans();
    }
    // eslint-disable-next-line
  }, [loading, user]);

  const fetchLoans = async () => {
    try {
      const data = await loanService.getLoans();
      setLoans(data);
    } catch (err) {
      setError("Failed to fetch loans: " + err.message);
    }
  };

  const handleAddLoan = async (e) => {
    e.preventDefault();
    try {
      await loanService.addLoan(newLoan);
      setNewLoan({ amount: "", interest_rate: "", term_months: "" });
      fetchLoans();
    } catch (err) {
      setError("Failed to add loan: " + err.message);
    }
  };

  const handleUpdateStatus = async (loanId, status) => {
    try {
      await loanService.updateLoanStatus(loanId, status);
      fetchLoans();
    } catch (err) {
      setError("Failed to update loan status: " + err.message);
    }
  };

  const handleDeleteLoan = async (loanId) => {
    try {
      await loanService.deleteLoan(loanId);
      fetchLoans();
    } catch (err) {
      setError("Failed to delete loan: " + err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/unauthorized" />;

  return (
    <div className="flex flex-col items-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div className="w-full max-w-7xl bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-4xl font-bold text-red-700 mb-4 tracking-tight">
          Admin Dashboard
        </h1>
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 rounded px-4 py-2 mb-4 text-sm">
            {error}
          </div>
        )}

        <section className="mb-8">
          <AdminDashboard />
        </section>
        <section className="mb-8 grid gap-8 grid-cols-1 md:grid-cols-2">
          <LoanPaymentWaiverApprovalRegionTrend />
          <LoanPaymentWaiverApprovalRegionHeatmap />
          <LoanPaymentWaiverApprovalRegionChart />
          <LoanPaymentWaiverApprovalRegionTimeline />
        </section>
        <section className="mb-8 grid gap-8 grid-cols-1 md:grid-cols-2">
          <AuditLogTable />
          <AdminUserTable />
        </section>

        <section className="mt-8">
          <div className="bg-red-50 p-6 rounded-lg shadow mb-8">
            <h2 className="text-2xl font-bold mb-4 text-red-500">Add New Loan</h2>
            <form onSubmit={handleAddLoan} className="flex flex-col md:flex-row gap-4">
              <input
                type="number"
                placeholder="Amount"
                value={newLoan.amount}
                onChange={(e) => setNewLoan({ ...newLoan, amount: e.target.value })}
                className="p-2 border border-red-200 rounded-lg focus:border-red-400 bg-white"
                required
              />
              <input
                type="number"
                placeholder="Interest Rate (%)"
                value={newLoan.interest_rate}
                onChange={(e) => setNewLoan({ ...newLoan, interest_rate: e.target.value })}
                className="p-2 border border-red-200 rounded-lg focus:border-red-400 bg-white"
                required
              />
              <input
                type="number"
                placeholder="Term (Months)"
                value={newLoan.term_months}
                onChange={(e) => setNewLoan({ ...newLoan, term_months: e.target.value })}
                className="p-2 border border-red-200 rounded-lg focus:border-red-400 bg-white"
                required
              />
              <button
                type="submit"
                className="bg-linear-to-r from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 text-white px-6 py-2 rounded-lg font-semibold shadow transition"
              >
                Add Loan
              </button>
            </form>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4 text-red-500">Manage Loans</h2>
            {loans.length === 0 ? (
              <p className="text-gray-600">No loans available.</p>
            ) : (
              <ul className="space-y-4">
                {loans.map((loan) => (
                  <li key={loan.id} className="flex flex-col md:flex-row gap-4 items-center p-4 bg-red-50 rounded-lg shadow">
                    <span className="flex-1 text-gray-800 font-medium">
                      Amount: <span className="text-red-700 font-bold">${loan.amount}</span> | Rate:{" "}
                      <span className="text-red-700 font-bold">{loan.interest_rate}%</span> | Term:{" "}
                      <span className="text-red-700 font-bold">{loan.term_months} months</span> | Status:{" "}
                      <span className="font-semibold">{loan.status}</span>
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateStatus(loan.id, "approved")}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded transition"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(loan.id, "rejected")}
                        className="bg-red-500 hover:bg-red-700 text-white px-3 py-1 rounded transition"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleDeleteLoan(loan.id)}
                        className="bg-gray-400 hover:bg-gray-600 text-white px-3 py-1 rounded transition"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminPage;