import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import api from "../services/api";

function LoanPaymentWaiverApprovalChart() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get("/waivers/approval-stats");
      const stats = res.stats || { approved: 0, rejected: 0, pending: 0 };
      setChartData({
        labels: ["Approved", "Rejected", "Pending"],
        datasets: [
          {
            data: [stats.approved, stats.rejected, stats.pending],
            backgroundColor: ["#10b981", "#ef4444", "#fbbf24"],
          },
        ],
      });
    };
    fetchStats();
  }, []);

  if (!chartData) return <div>Loading waiver approval chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-4">Waiver Approval Distribution</h2>
      <Pie data={chartData} />
    </div>
  );
}

export default LoanPaymentWaiverApprovalChart;
