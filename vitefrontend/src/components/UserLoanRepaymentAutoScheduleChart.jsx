import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-stats`);
      const stats = res.stats || { active: 0, inactive: 0 };
      setChartData({
        labels: ["Active", "Inactive"],
        datasets: [
          {
            data: [stats.active, stats.inactive],
            backgroundColor: ["#10b981", "#ef4444"],
          },
        ],
      });
    };
    fetchStats();
  }, [userId]);

  if (!chartData) return <div>Loading auto-schedule chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-4">Auto Repayment Schedule Status</h2>
      <Pie data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleChart;
