import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanExceptionTimeline() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      const res = await api.get("/exceptions/timeline");
      const timeline = res.timeline || [];
      setChartData({
        labels: timeline.map((row) => row.date),
        datasets: [
          {
            label: "Exceptions",
            data: timeline.map((row) => row.count),
            backgroundColor: "#6366f1",
          },
        ],
      });
    };
    fetchTimeline();
  }, []);

  if (!chartData) return <div>Loading exception timeline...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Exception Timeline</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default AdminLoanExceptionTimeline;
