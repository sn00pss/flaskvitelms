import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function AdminDashboard() {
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

  if (loading) return <div>Loading dashboard...</div>;
  if (!stats) return <div>Failed to load dashboard stats.</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
      <div className="bg-white p-6 rounded shadow text-center">
        <div className="text-2xl font-bold">{stats.total_loans}</div>
        <div className="text-gray-600">Total Loans</div>
      </div>
      <div className="bg-white p-6 rounded shadow text-center">
        <div className="text-2xl font-bold">{stats.total_users}</div>
        <div className="text-gray-600">Total Users</div>
      </div>
      <div className="bg-white p-6 rounded shadow text-center">
        <div className="text-2xl font-bold">
          ${stats.total_paid?.toLocaleString()}
        </div>
        <div className="text-gray-600">Total Paid</div>
      </div>
    </div>
  );
}

export default AdminDashboard;
