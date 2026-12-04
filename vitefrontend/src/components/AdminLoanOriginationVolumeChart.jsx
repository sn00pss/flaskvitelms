import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function AdminLoanOriginationVolumeChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchVolume = async () => {
      const res = await api.get("/admin/loan-origination-volume");
      const volume = res.volume || [];
      setChartData({
        labels: volume.map((row) => row.month),
        datasets: [
          {
            label: "Origination Volume",
            data: volume.map((row) => row.amount),
            backgroundColor: "#60a5fa",
          },
        ],
      });
    };
    fetchVolume();
  }, []);

  if (!chartData) return <div>Loading origination volume chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Origination Volume</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default AdminLoanOriginationVolumeChart;
