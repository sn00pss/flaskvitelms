import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalRegionGeoStats() {
  const [geoStats, setGeoStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGeoStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/waivers/approval-region-geo-stats");
        setGeoStats(res.stats || []);
      } catch {
        setGeoStats([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGeoStats();
  }, []);

  if (loading) return <div>Loading region geo stats...</div>;
  if (!geoStats.length) return <div>No region geo stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Waiver Approval Region Geo Stats
      </h2>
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
          {geoStats.map((row, idx) => (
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

export default LoanPaymentWaiverApprovalRegionGeoStats;
