import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionStats({ userId }) {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/users/${userId}/auto-schedule-region-stats`,
        );
        setStats(res.stats || []);
      } catch {
        setStats([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [userId]);

  if (loading) return <div>Loading region stats...</div>;
  if (!stats.length) return <div>No region stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Region Stats
      </h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Region</th>
            <th>Active</th>
            <th>Inactive</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row, idx) => (
            <tr key={idx}>
              <td>{row.region}</td>
              <td>{row.active}</td>
              <td>{row.inactive}</td>
              <td>{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleRegionStats;
