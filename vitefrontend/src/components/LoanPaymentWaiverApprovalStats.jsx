import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/waivers/approval-stats");
        setStats(res.stats || null);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading waiver approval stats...</div>;
  if (!stats) return <div>No waiver approval stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Waiver Approval Stats</h2>
      <div>
        Total Requests:{" "}
        <span className="font-semibold">{stats.total_requests}</span>
      </div>
      <div>
        Approved: <span className="font-semibold">{stats.approved}</span>
      </div>
      <div>
        Rejected: <span className="font-semibold">{stats.rejected}</span>
      </div>
      <div>
        Pending: <span className="font-semibold">{stats.pending}</span>
      </div>
      <div>
        Approval Rate:{" "}
        <span className="font-semibold">{stats.approval_rate}%</span>
      </div>
    </div>
  );
}

export default LoanPaymentWaiverApprovalStats;
