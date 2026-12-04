import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleTrend({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-trend`);
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Active Schedules",
            data: trend.map((row) => row.active),
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Inactive Schedules",
            data: trend.map((row) => row.inactive),
            borderColor: "#ef4444",
            backgroundColor: "rgba(239,68,68,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchTrend();
  }, [userId]);

  if (!chartData) return <div>Loading auto-schedule trend...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Auto Repayment Schedule Trend</h2>
      <Line data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleTrend;
