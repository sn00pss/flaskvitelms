import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalRegionStats() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/waivers/approval-region-stats");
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
      <h2 className="text-lg font-bold mb-2">Waiver Approval Region Stats</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Region</th>
            <th>Approvals</th>
            <th>Rejections</th>
            <th>Pending</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row, idx) => (
            <tr key={idx}>
              <td>{row.region}</td>
              <td>{row.approved}</td>
              <td>{row.rejected}</td>
              <td>{row.pending}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LoanPaymentWaiverApprovalRegionStats;
