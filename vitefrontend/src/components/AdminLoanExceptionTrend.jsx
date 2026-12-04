import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionTrend() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get("/exceptions/trend");
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Exceptions",
            data: trend.map((row) => row.count),
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchTrend();
  }, []);

  if (!chartData) return <div>Loading exception trend...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Exception Trend</h2>
      <Line data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionTrend;
