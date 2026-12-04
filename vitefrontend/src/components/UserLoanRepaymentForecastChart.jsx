import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import loanService from "../services/loanService";

function UserLoanRepaymentForecastChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchForecast = async () => {
      const loans = await loanService.getMyLoans();
      const forecast = [];
      (loans || []).forEach((loan) => {
        (loan.forecast || []).forEach((row) => {
          forecast.push({
            date: new Date(row.date).toLocaleDateString(),
            amount: row.amount,
          });
        });
      });
      // Group by date
      const grouped = forecast.reduce((acc, curr) => {
        acc[curr.date] = (acc[curr.date] || 0) + curr.amount;
        return acc;
      }, {});
      setChartData({
        labels: Object.keys(grouped),
        datasets: [
          {
            label: "Forecasted Repayment",
            data: Object.values(grouped),
            borderColor: "#f59e42",
            backgroundColor: "rgba(245,158,66,0.1)",
            fill: true,
            tension: 0.1,
          },
        ],
      });
    };
    fetchForecast();
  }, [userId]);

  if (!chartData) return <div>Loading repayment forecast chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Repayment Forecast</h2>
      <Line data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentForecastChart;
