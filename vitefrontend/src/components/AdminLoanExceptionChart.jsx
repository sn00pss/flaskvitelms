import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get("/exceptions/type-stats");
      const stats = res.stats || [];
      setChartData({
        labels: stats.map((s) => s.type),
        datasets: [
          {
            label: "Count",
            data: stats.map((s) => s.count),
            backgroundColor: "#f59e42",
          },
        ],
      });
    };
    fetchStats();
  }, []);

  if (!chartData) return <div>Loading exception chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Exception Types Distribution</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionChart;
