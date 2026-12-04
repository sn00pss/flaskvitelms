import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import loanService from "../services/loanService";

function UserLoanTopUpHistoryChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchTopUps = async () => {
      const loans = await loanService.getMyLoans();
      const topUps = [];
      (loans || []).forEach((loan) => {
        (loan.top_ups || []).forEach((topUp) => {
          topUps.push({
            date: new Date(topUp.created_at).toLocaleDateString(),
            amount: topUp.amount,
          });
        });
      });
      // Group by date
      const grouped = topUps.reduce((acc, curr) => {
        acc[curr.date] = (acc[curr.date] || 0) + curr.amount;
        return acc;
      }, {});
      setChartData({
        labels: Object.keys(grouped),
        datasets: [
          {
            label: "Top-Up Amount",
            data: Object.values(grouped),
            backgroundColor: "#a78bfa",
          },
        ],
      });
    };
    fetchTopUps();
  }, [userId]);

  if (!chartData) return <div>Loading top-up history chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Top-Up History</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default UserLoanTopUpHistoryChart;
