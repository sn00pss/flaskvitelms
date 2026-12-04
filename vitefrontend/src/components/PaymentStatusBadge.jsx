import React from "react";

function PaymentStatusBadge({ status }) {
  let color = "gray";
  if (status === "completed") color = "green";
  else if (status === "pending") color = "yellow";
  else if (status === "failed") color = "red";

  return (
    <span
      className={`inline-block px-2 py-1 rounded text-white bg-${color}-500 text-xs font-semibold`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default PaymentStatusBadge;
