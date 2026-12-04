import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-region-stats`);
      const stats = res.stats || [];
      setChartData({
        labels: stats.map((s) => s.region),
        datasets: [
          {
            label: "Active",
            data: stats.map((s) => s.active),
            backgroundColor: "#10b981",
          },
          {
            label: "Inactive",
            data: stats.map((s) => s.inactive),
            backgroundColor: "#ef4444",
          },
          {
            label: "Total",
            data: stats.map((s) => s.total),
            backgroundColor: "#6366f1",
          },
        ],
      });
    };
    fetchStats();
  }, [userId]);

  if (!chartData) return <div>Loading region auto-schedule chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Region Chart
      </h2>
      <Bar data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleRegionChart;
