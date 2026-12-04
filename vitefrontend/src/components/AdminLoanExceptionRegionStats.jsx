import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionRegionStats() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/exceptions/region-stats");
        setStats(res.stats || []);
      } catch {
        setStats([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading region stats...</div>;
  if (!stats.length) return <div>No region stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Region Stats</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Region</th>
            <th>Total Exceptions</th>
            <th>Open</th>
            <th>Resolved</th>
            <th>Escalated</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row, idx) => (
            <tr key={idx}>
              <td>{row.region}</td>
              <td>{row.total}</td>
              <td>{row.open}</td>
              <td>{row.resolved}</td>
              <td>{row.escalated}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminLoanExceptionRegionStats;
