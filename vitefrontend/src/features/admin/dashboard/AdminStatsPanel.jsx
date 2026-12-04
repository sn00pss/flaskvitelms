import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import DashboardCard from "../../../components/DashboardCard";

function AdminStatsPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data || res);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading stats...</div>;
  if (!stats) return <div>Failed to load stats.</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
      <DashboardCard
        title="Total Loans"
        value={stats.total_loans}
        icon="account_balance"
        color="blue"
      />
      <DashboardCard
        title="Total Users"
        value={stats.total_users}
        icon="people"
        color="green"
      />
      <DashboardCard
        title="Total Paid"
        value={`$${stats.total_paid?.toLocaleString()}`}
        icon="attach_money"
        color="yellow"
      />
    </div>
  );
}

export default AdminStatsPanel;
