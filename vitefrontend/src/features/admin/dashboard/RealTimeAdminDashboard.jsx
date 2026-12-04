import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import DashboardCard from "../../../components/DashboardCard";

function RealTimeAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [overdues, setOverdues] = useState(0);
  const [loading, setLoading] = useState(true);

  // Polling every 10 seconds for real-time updates
  useEffect(() => {
    let interval;
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data || res);
        // Fetch overdue loans
        const overdueRes = await api.get("/loans/filter?status=overdue");
        setOverdues(overdueRes.loans ? overdueRes.loans.length : 0);
      } catch {
        setStats(null);
        setOverdues(0);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div>Loading real-time dashboard...</div>;
  if (!stats) return <div>Failed to load dashboard stats.</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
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
      <DashboardCard
        title="Overdue Loans"
        value={overdues}
        icon="warning"
        color="red"
      />
    </div>
  );
}

export default RealTimeAdminDashboard;
