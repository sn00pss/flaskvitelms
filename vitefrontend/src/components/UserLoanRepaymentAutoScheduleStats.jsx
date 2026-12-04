import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleStats({ userId }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/auto-schedule-stats`);
        setStats(res.stats || null);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [userId]);

  if (loading) return <div>Loading auto-schedule stats...</div>;
  if (!stats) return <div>No auto-schedule stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Auto Repayment Schedule Stats</h2>
      <div>
        Total Schedules:{" "}
        <span className="font-semibold">{stats.total_schedules}</span>
      </div>
      <div>
        Active: <span className="font-semibold">{stats.active}</span>
      </div>
      <div>
        Inactive: <span className="font-semibold">{stats.inactive}</span>
      </div>
      <div>
        Success Rate:{" "}
        <span className="font-semibold">{stats.success_rate}%</span>
      </div>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleStats;
