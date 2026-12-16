import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import loanService from "../../services/loanService";
import { useAuth } from "../../context/AuthContext";
import AdminStatsPanel from "../../components/admin/AdminStatsPanel";
import AdminLoanList from "../../components/admin/AdminLoanList";

function AdminPage() {
  const { user, loading } = useAuth();
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("overview");
  const [refreshKey, setRefreshKey] = useState(0);  // ← NEW

  const fetchLoans = async () => {
    setLoadingLoans(true);
    setError(null);
    try {
      const data = await loanService.getLoans({}, true);
      setLoans(data);
    } catch (err) {
      setError("Failed to fetch loans: " + err.message);
    } finally {
      setLoadingLoans(false);
    }
  };

  // Combined refresh — refreshes loans AND stats
  const handleRefresh = async () => {
    await fetchLoans();
    setRefreshKey(prev => prev + 1);  // ← triggers stats refetch
  };

  useEffect(() => {
    if (!loading && user && user.role === "admin") {
      fetchLoans();
    }
    // eslint-disable-next-line
  }, [loading, user]);

  const handleApprove = async (loanId) => {
    try {
      await loanService.updateLoanStatus(loanId, "approved");
      await handleRefresh();   // ← refresh BOTH
    } catch (err) {
      setError("Failed to approve loan: " + err.message);
    }
  };

  const handleReject = async (loanId) => {
    try {
      await loanService.updateLoanStatus(loanId, "rejected");
      await handleRefresh();   // ← refresh BOTH
    } catch (err) {
      setError("Failed to reject loan: " + err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/unauthorized" />;

  const pendingLoans = loans.filter((l) => (l.status || "").toLowerCase() === "pending");

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-6xl bg-white p-8 rounded-2xl shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl font-bold text-red-700 tracking-tight">
            Admin Dashboard
          </h1>
          <button
            onClick={handleRefresh}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded"
            disabled={loadingLoans}
          >
            {loadingLoans ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 rounded px-4 py-2 mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-gray-200">
          {[
            { key: "overview", label: "Overview" },
            { key: "approvals", label: `Approvals (${pendingLoans.length})` },
            { key: "loans", label: `All Loans (${loans.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 font-medium rounded-t ${
                tab === t.key
                  ? "bg-red-100 text-red-800 border-b-2 border-red-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <section>
            <AdminStatsPanel refreshKey={refreshKey} />
          </section>
        )}

        {/* APPROVALS */}
        {tab === "approvals" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">
              Pending Loan Applications
            </h2>
            <AdminLoanList
              loans={pendingLoans}
              onApprove={handleApprove}
              onReject={handleReject}
              loading={loadingLoans}
            />
          </section>
        )}

        {/* ALL LOANS */}
        {tab === "loans" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">
              All Loans
            </h2>
            <AdminLoanList
              loans={loans}
              onApprove={handleApprove}
              onReject={handleReject}
              loading={loadingLoans}
            />
          </section>
        )}
      </div>
    </div>
  );
}

export default AdminPage;