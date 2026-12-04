import React from "react";

function LoanStatusBadge({ status }) {
  let color = "gray";
  if (status === "approved") color = "green";
  else if (status === "pending") color = "yellow";
  else if (status === "rejected") color = "red";
  else if (status === "paid") color = "blue";

  return (
    <span
      className={`inline-block px-2 py-1 rounded text-white bg-${color}-500 text-xs font-semibold`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default LoanStatusBadge;
