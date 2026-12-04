import React from "react";

function DashboardCard({ title, value, icon, color = "blue" }) {
  return (
    <div
      className={`bg-${color}-100 p-6 rounded shadow text-center flex flex-col items-center`}
    >
      {icon && (
        <span className={`material-icons text-4xl text-${color}-500 mb-2`}>
          {icon}
        </span>
      )}
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-gray-600">{title}</div>
    </div>
  );
}

export default DashboardCard;
