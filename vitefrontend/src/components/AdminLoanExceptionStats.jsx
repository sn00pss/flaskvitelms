import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/exceptions/stats");
        setStats(res.stats || null);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading exception stats...</div>;
  if (!stats) return <div>No exception stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Exception Stats</h2>
      <div>
        Total Exceptions:{" "}
        <span className="font-semibold">{stats.total_exceptions}</span>
      </div>
      <div>
        Open: <span className="font-semibold">{stats.open}</span>
      </div>
      <div>
        Resolved: <span className="font-semibold">{stats.resolved}</span>
      </div>
      <div>
        Escalated: <span className="font-semibold">{stats.escalated}</span>
      </div>
      <div>
        Resolution Rate:{" "}
        <span className="font-semibold">{stats.resolution_rate}%</span>
      </div>
    </div>
  );
}

export default AdminLoanExceptionStats;
