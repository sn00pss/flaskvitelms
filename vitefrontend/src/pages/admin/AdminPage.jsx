import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import loanService from "../../services/loanService";
import userService from "../../services/userService";
import { useAuth } from "../../context/AuthContext";
import AdminStatsPanel from "../../components/admin/AdminStatsPanel";
import AdminLoanList from "../../components/admin/AdminLoanList";
import AdminUserList from "../../components/admin/AdminUserList";
import AdminAuditLog from "../../components/admin/AdminAuditLog";
import AdminAnalytics from "../../components/admin/AdminAnalytics";   // ← ADD

function AdminPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("overview");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchLoans = async () => {
    setLoadingLoans(true);
    try {
      const data = await loanService.getLoans({}, true);
      setLoans(data);
    } catch (err) {
      setError("Failed to fetch loans: " + err.message);
    } finally {
      setLoadingLoans(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await userService.getUsers(1, 100);
      setUsers(res.users || []);
    } catch (err) {
      setError("Failed to fetch users: " + err.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleRefresh = async () => {
    await fetchLoans();
    await fetchUsers();
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    if (!loading && user && user.role === "admin") {
      fetchLoans();
      fetchUsers();
    }
    // eslint-disable-next-line
  }, [loading, user]);

  const handleApprove = async (loanId) => {
    try {
      await loanService.updateLoanStatus(loanId, "approved");
      await handleRefresh();
    } catch (err) {
      setError("Failed to approve loan: " + err.message);
    }
  };

  const handleReject = async (loanId) => {
    try {
      await loanService.updateLoanStatus(loanId, "rejected");
      await handleRefresh();
    } catch (err) {
      setError("Failed to reject loan: " + err.message);
    }
  };

  const handleDisburse = async (loanId) => {
    try {
      await loanService.updateLoanStatus(loanId, "active");
      await handleRefresh();
    } catch (err) {
      setError("Failed to disburse loan: " + err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/unauthorized" />;

  const pendingLoans = loans.filter(
    (l) => (l.status || "").toLowerCase() === "pending"
  );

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
            disabled={loadingLoans || loadingUsers}
          >
            {loadingLoans || loadingUsers ? "Loading..." : "Refresh"}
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
            { key: "analytics", label: "Analytics" },   // ← ADD
            { key: "approvals", label: `Approvals (${pendingLoans.length})` },
            { key: "loans", label: `All Loans (${loans.length})` },
            { key: "users", label: `Users (${users.length})` },
            { key: "audit", label: "Audit Log" },
            { key: "reports", label: "Reports" },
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

        {tab === "overview" && (
          <section>
            <AdminStatsPanel refreshKey={refreshKey} />
          </section>
        )}

        {tab === "analytics" && (   // ← ADD
        <section>
          <AdminAnalytics refreshKey={refreshKey} />
        </section>
      )}

        {tab === "approvals" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">
              Pending Loan Applications
            </h2>
            <AdminLoanList
              loans={pendingLoans}
              onApprove={handleApprove}
              onReject={handleReject}
              onDisburse={handleDisburse}
              onViewDetails={(loanId) => navigate(`/loans/${loanId}`)}
              loading={loadingLoans}
            />
          </section>
        )}

        {tab === "loans" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">All Loans</h2>
            <AdminLoanList
              loans={loans}
              onApprove={handleApprove}
              onReject={handleReject}
              onDisburse={handleDisburse}
              onViewDetails={(loanId) => navigate(`/loans/${loanId}`)}
              loading={loadingLoans}
            />
          </section>
        )}

        {tab === "users" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">
              User Management
            </h2>
            <AdminUserList
              users={users}
              loading={loadingUsers}
              onUsersUpdated={fetchUsers}
            />
          </section>
        )}

        {tab === "audit" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">Audit Log</h2>
            <AdminAuditLog refreshKey={refreshKey} />
          </section>
        )}

        {tab === "reports" && (
          <section>
            <h2 className="text-xl font-bold text-red-700 mb-3">Reports &amp; Exports</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Download CSV / PDF of loans and payments.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => navigate("/admin/reports")}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium"
              >
                Open Reports Page →
              </button>
              <button
                onClick={() => navigate("/admin/borrower-fields")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
              >
                Manage Borrower Fields →
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default AdminPage;