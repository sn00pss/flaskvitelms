import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionRegionChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get("/exceptions/region-stats");
      const stats = res.stats || [];
      setChartData({
        labels: stats.map((s) => s.region),
        datasets: [
          {
            label: "Total Exceptions",
            data: stats.map((s) => s.total),
            backgroundColor: "#6366f1",
          },
          {
            label: "Open",
            data: stats.map((s) => s.open),
            backgroundColor: "#fbbf24",
          },
          {
            label: "Resolved",
            data: stats.map((s) => s.resolved),
            backgroundColor: "#10b981",
          },
          {
            label: "Escalated",
            data: stats.map((s) => s.escalated),
            backgroundColor: "#ef4444",
          },
        ],
      });
    };
    fetchStats();
  }, []);

  if (!chartData) return <div>Loading region exception chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Region Chart</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionRegionChart;
