import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import loanService from "../services/loanService";

function UserLoanPurposeHistoryChart({ userId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchLoans = async () => {
      const loans = await loanService.getMyLoans();
      const purposeCounts = {};
      (loans || []).forEach((loan) => {
        purposeCounts[loan.purpose] = (purposeCounts[loan.purpose] || 0) + 1;
      });
      setChartData({
        labels: Object.keys(purposeCounts),
        datasets: [
          {
            data: Object.values(purposeCounts),
            backgroundColor: [
              "#60a5fa",
              "#f59e42",
              "#10b981",
              "#a78bfa",
              "#f87171",
              "#fbbf24",
            ],
          },
        ],
      });
    };
    fetchLoans();
  }, [userId]);

  if (!chartData) return <div>Loading purpose chart...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Purpose Distribution</h2>
      <Pie data={chartData} />
    </div>
  );
}

export default UserLoanPurposeHistoryChart;
