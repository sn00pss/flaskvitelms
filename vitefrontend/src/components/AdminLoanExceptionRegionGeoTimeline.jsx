import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionRegionGeoTimeline() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      const res = await api.get("/exceptions/region-geo-timeline");
      const timeline = res.timeline || [];
      setChartData({
        labels: timeline.map((row) => row.date),
        datasets: [
          {
            label: "Total Exceptions",
            data: timeline.map((row) => row.total),
            backgroundColor: "#6366f1",
          },
          {
            label: "Open",
            data: timeline.map((row) => row.open),
            backgroundColor: "#fbbf24",
          },
          {
            label: "Resolved",
            data: timeline.map((row) => row.resolved),
            backgroundColor: "#10b981",
          },
          {
            label: "Escalated",
            data: timeline.map((row) => row.escalated),
            backgroundColor: "#ef4444",
          },
        ],
      });
    };
    fetchTimeline();
  }, []);

  if (!chartData) return <div>Loading region geo timeline...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-4">Exception Region Geo Timeline</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionRegionGeoTimeline;
