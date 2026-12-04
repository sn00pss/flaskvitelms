import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionTrend({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-region-trend`);
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Active",
            data: trend.map((row) => row.active),
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Inactive",
            data: trend.map((row) => row.inactive),
            borderColor: "#ef4444",
            backgroundColor: "rgba(239,68,68,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Total",
            data: trend.map((row) => row.total),
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchTrend();
  }, [userId]);

  if (!chartData) return <div>Loading region trend...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-4">
        Auto Repayment Schedule Region Trend
      </h2>
      <Line data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleRegionTrend;
