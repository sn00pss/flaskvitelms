import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionRegionTrend() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get("/exceptions/region-trend");
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Total Exceptions",
            data: trend.map((row) => row.total),
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Open",
            data: trend.map((row) => row.open),
            borderColor: "#fbbf24",
            backgroundColor: "rgba(251,191,36,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Resolved",
            data: trend.map((row) => row.resolved),
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Escalated",
            data: trend.map((row) => row.escalated),
            borderColor: "#ef4444",
            backgroundColor: "rgba(239,68,68,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchTrend();
  }, []);

  if (!chartData) return <div>Loading region trend...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-4">Exception Region Trend</h2>
      <Line data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionRegionTrend;
