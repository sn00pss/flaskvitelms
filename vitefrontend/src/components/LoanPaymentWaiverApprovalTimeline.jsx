import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import api from "../services/api";

function LoanPaymentWaiverApprovalTimeline() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      const res = await api.get("/waivers/approval-timeline");
      const timeline = res.timeline || [];
      setChartData({
        labels: timeline.map((row) => row.date),
        datasets: [
          {
            label: "Approvals",
            data: timeline.map((row) => row.approved),
            backgroundColor: "#10b981",
          },
          {
            label: "Rejections",
            data: timeline.map((row) => row.rejected),
            backgroundColor: "#ef4444",
          },
        ],
      });
    };
    fetchTimeline();
  }, []);

  if (!chartData) return <div>Loading waiver approval timeline...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Waiver Approval Timeline</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default LoanPaymentWaiverApprovalTimeline;
