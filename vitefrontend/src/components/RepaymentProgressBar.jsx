import React from "react";

function RepaymentProgressBar({ total, paid }) {
  const percent =
    total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  let color = "bg-green-500";
  if (percent < 100 && percent >= 50) color = "bg-yellow-500";
  if (percent < 50) color = "bg-red-500";

  return (
    <div className="w-full bg-gray-200 rounded h-6 mt-2">
      <div
        className={`${color} h-6 rounded`}
        style={{ width: `${percent}%`, transition: "width 0.5s" }}
      />
      <div className="text-xs text-center mt-1">
        {percent}% repaid (${paid} of ${total})
      </div>
    </div>
  );
}

export default RepaymentProgressBar;
