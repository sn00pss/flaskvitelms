import React from "react";
import { Line } from "react-chartjs-2";

function LoanRepaymentScheduleChart({ schedule }) {
  if (!schedule || !schedule.length)
    return <div>No schedule data available.</div>;

  const data = {
    labels: schedule.map((row) => `Month ${row.month}`),
    datasets: [
      {
        label: "Balance",
        data: schedule.map((row) => row.balance),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.1)",
        fill: true,
        tension: 0.1,
      },
      {
        label: "Principal",
        data: schedule.map((row) => row.principal),
        borderColor: "#10b981",
        backgroundColor: "rgba(16,185,129,0.1)",
        fill: false,
        tension: 0.1,
      },
      {
        label: "Interest",
        data: schedule.map((row) => row.interest),
        borderColor: "#f59e42",
        backgroundColor: "rgba(245,158,66,0.1)",
        fill: false,
        tension: 0.1,
      },
    ],
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Repayment Schedule Chart</h2>
      <Line data={data} />
    </div>
  );
}

export default LoanRepaymentScheduleChart;
