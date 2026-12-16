import React, { useEffect, useState } from "react";
import api from "../../services/api";

/**
 * Admin dashboard stats: counts + revenue.
 * Calls GET /api/admin/stats (admin-only).
 */
function AdminStatsPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // api interceptor returns response.data (the full body)
        const res = await api.get("/admin/stats");
        setStats(res?.data ?? res ?? null);
      } catch (err) {
        setError(err.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="text-gray-500">Loading stats...</div>;
  if (error) {
    return (
      <div className="bg-red-100 border border-red-300 text-red-700 p-3 rounded text-sm">
        {error}
      </div>
    );
  }
  if (!stats) return null;

  const cards = [
    { label: "Total Users", value: stats.total_users ?? 0, color: "text-blue-700" },
    { label: "Total Loans", value: stats.total_loans ?? 0, color: "text-gray-900" },
    { label: "Pending Loans", value: stats.pending_loans ?? 0, color: "text-yellow-700" },
    { label: "Active Loans", value: stats.active_loans ?? 0, color: "text-green-700" },
    {
      label: "Total Paid",
      value: `₱${Number(stats.total_paid ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      color: "text-red-700",
    },
    {
      label: "Active Loan Value",
      value: `₱${Number(stats.active_loan_value ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      color: "text-orange-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className="bg-white p-4 rounded-lg shadow border border-red-100"
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide">
            {c.label}
          </div>
          <div className={`text-xl font-bold font-mono ${c.color}`}>
            {c.value}
          </div>
        </div>
      ))}
    </div>
  );
}

export default AdminStatsPanel;