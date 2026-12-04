import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

function LoanPaymentWaiverApprovalTrend() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTrend = async () => {
      const res = await api.get("/waivers/approval-trend");
      const trend = res.trend || [];
      setChartData({
        labels: trend.map((row) => row.month),
        datasets: [
          {
            label: "Approved",
            data: trend.map((row) => row.approved),
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Rejected",
            data: trend.map((row) => row.rejected),
            borderColor: "#ef4444",
            backgroundColor: "rgba(239,68,68,0.1)",
            fill: true,
            tension: 0.1,
          },
          {
            label: "Pending",
            data: trend.map((row) => row.pending),
            borderColor: "#fbbf24",
            backgroundColor: "rgba(251,191,36,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchTrend();
  }, []);

  if (!chartData) return <div>Loading waiver approval trend...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Waiver Approval Trend</h2>
      <Line data={chartData} />
    </div>
  );
}

export default LoanPaymentWaiverApprovalTrend;
