import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import loanService from "../services/loanService";

function UserLoanPrepaymentHistoryChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchPrepayments = async () => {
      const loans = await loanService.getMyLoans();
      const prepayments = [];
      (loans || []).forEach((loan) => {
        (loan.prepayments || []).forEach((prepay) => {
          prepayments.push({
            date: new Date(prepay.created_at).toLocaleDateString(),
            amount: prepay.amount,
          });
        });
      });
      // Group by date
      const grouped = prepayments.reduce((acc, curr) => {
        acc[curr.date] = (acc[curr.date] || 0) + curr.amount;
        return acc;
      }, {});
      setChartData({
        labels: Object.keys(grouped),
        datasets: [
          {
            label: "Prepayment Amount",
            data: Object.values(grouped),
            backgroundColor: "#10b981",
          },
        ],
      });
    };
    fetchPrepayments();
  }, [userId]);

  if (!chartData) return <div>Loading prepayment history chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Prepayment History</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default UserLoanPrepaymentHistoryChart;
