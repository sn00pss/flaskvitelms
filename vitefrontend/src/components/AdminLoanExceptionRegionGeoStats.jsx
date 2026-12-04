import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionRegionGeoStats() {
  const [geoStats, setGeoStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGeoStats = async () => {
      setLoading(true);
      try {
        const res = await api.get("/exceptions/region-geo-stats");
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
      <h2 className="text-lg font-bold mb-2">Exception Region Geo Stats</h2>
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
          {geoStats.map((row, idx) => (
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

export default AdminLoanExceptionRegionGeoStats;
