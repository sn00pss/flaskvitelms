import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Visualizes the balance decrease over the loan term.
 * Uses the same `schedule` array as RepaymentScheduleTable.
 */
function BalanceChart({ schedule = [] }) {
  if (!schedule || schedule.length === 0) {
    return null;
  }

  const labels = schedule.map((r) => `M${r.month}`);
  const balances = schedule.map((r) => r.balance);
  const principals = schedule.map((r) => r.principal);
  const interests = schedule.map((r) => r.interest);

  const data = {
    labels,
    datasets: [
      {
        label: "Remaining Balance (₱)",
        data: balances,
        borderColor: "rgb(185, 28, 28)", // red-700
        backgroundColor: "rgba(185, 28, 28, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: "rgb(185, 28, 28)",
        yAxisID: "y",
        order: 1,
      },
      {
        label: "Principal Portion (₱)",
        data: principals,
        borderColor: "rgb(22, 163, 74)", // green-600
        backgroundColor: "rgba(22, 163, 74, 0.6)",
        type: "bar",
        yAxisID: "y1",
        order: 2,
      },
      {
        label: "Interest Portion (₱)",
        data: interests,
        borderColor: "rgb(234, 88, 12)", // orange-600
        backgroundColor: "rgba(234, 88, 12, 0.6)",
        type: "bar",
        yAxisID: "y1",
        order: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      title: {
        display: true,
        text: "Balance Over Time",
        font: { size: 16, weight: "bold" },
        color: "#b91c1c",
      },
      legend: {
        position: "bottom",
        labels: { boxWidth: 12, padding: 12 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const value = ctx.parsed.y;
            return `${ctx.dataset.label}: ₱${value.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "Month" },
      },
      y: {
        position: "left",
        beginAtZero: true,
        title: { display: true, text: "Balance (₱)" },
        ticks: {
          callback: (v) => `₱${v.toLocaleString()}`,
        },
      },
      y1: {
        position: "right",
        beginAtZero: true,
        grid: { drawOnChartArea: false },
        title: { display: true, text: "Principal / Interest (₱)" },
        ticks: {
          callback: (v) => `₱${v.toLocaleString()}`,
        },
      },
    },
  };

  return (
    <div className="w-full bg-white p-4 rounded-lg">
      <Line data={data} options={options} />
    </div>
  );
}

export default BalanceChart;