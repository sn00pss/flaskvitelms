import React, { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanPortfolioRiskChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchRisk = async () => {
      const res = await api.get("/admin/loan-portfolio-risk");
      const risk = res.risk || { Low: 0, Medium: 0, High: 0 };
      setChartData({
        labels: Object.keys(risk),
        datasets: [
          {
            data: Object.values(risk),
            backgroundColor: ["#10b981", "#fbbf24", "#ef4444"],
          },
        ],
      });
    };
    fetchRisk();
  }, []);

  if (!chartData) return <div>Loading risk chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Portfolio Risk Distribution</h2>
      <Doughnut data={chartData} />
    </div>
  );
}

export default AdminLoanPortfolioRiskChart;
