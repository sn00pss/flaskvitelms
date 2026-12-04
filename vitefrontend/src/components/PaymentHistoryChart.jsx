import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import loanService from "../services/loanService";

function PaymentHistoryChart({ loanId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchPayments = async () => {
      const payments = await loanService.getPayments(loanId);
      const sorted = (payments || []).sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at),
      );
      setChartData({
        labels: sorted.map((p) => new Date(p.created_at).toLocaleDateString()),
        datasets: [
          {
            label: "Payment Amount",
            data: sorted.map((p) => p.amount),
            fill: false,
            borderColor: "#3b82f6",
            tension: 0.1,
          },
        ],
      });
    };
    if (loanId) fetchPayments();
  }, [loanId]);

  if (!chartData) return <div>Loading payment chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Payment History</h2>
      <Line data={chartData} />
    </div>
  );
}

export default PaymentHistoryChart;
