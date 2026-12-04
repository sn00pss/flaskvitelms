import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionGeoStats({ userId }) {
  const [geoStats, setGeoStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGeoStats = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/users/${userId}/auto-schedule-region-geo-stats`,
        );
        setGeoStats(res.stats || []);
      } catch {
        setGeoStats([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGeoStats();
  }, [userId]);

  if (loading) return <div>Loading region geo stats...</div>;
  if (!geoStats.length) return <div>No region geo stats available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Region Geo Stats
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
          {geoStats.map((row, idx) => (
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

export default UserLoanRepaymentAutoScheduleRegionGeoStats;
