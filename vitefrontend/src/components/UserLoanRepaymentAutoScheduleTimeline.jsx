import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleTimeline({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-timeline`);
      const timeline = res.timeline || [];
      setChartData({
        labels: timeline.map((row) => row.date),
        datasets: [
          {
            label: "Active",
            data: timeline.map((row) => row.active),
            backgroundColor: "#10b981",
          },
          {
            label: "Inactive",
            data: timeline.map((row) => row.inactive),
            backgroundColor: "#ef4444",
          },
        ],
      });
    };
    fetchTimeline();
  }, [userId]);

  if (!chartData) return <div>Loading auto-schedule timeline...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">
        Auto Repayment Schedule Timeline
      </h2>
      <Bar data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleTimeline;
