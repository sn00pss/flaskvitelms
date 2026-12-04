import React from "react";

const statuses = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Paid", value: "paid" },
  { label: "Overdue", value: "overdue" },
];

function LoanStatusFilterTabs({ currentStatus, onChange }) {
  return (
    <div className="flex gap-2 mb-4">
      {statuses.map((status) => (
        <button
          key={status.value}
          className={`px-4 py-2 rounded ${
            currentStatus === status.value
              ? "bg-blue-500 text-white"
              : "bg-gray-200 text-gray-700"
          }`}
          onClick={() => onChange(status.value)}
        >
          {status.label}
        </button>
      ))}
    </div>
  );
}

export default LoanStatusFilterTabs;
