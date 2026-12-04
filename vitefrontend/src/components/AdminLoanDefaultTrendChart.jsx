import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanDefaultTrendChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get("/admin/loan-default-trend");
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Default Rate (%)",
            data: trend.map((row) => row.default_rate),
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

  if (!chartData) return <div>Loading default trend chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Default Trend</h2>
      <Line data={chartData} />
    </div>
  );
}

export default AdminLoanDefaultTrendChart;
