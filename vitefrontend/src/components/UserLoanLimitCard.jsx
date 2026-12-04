import React from "react";

function UserLoanLimitCard({ limit, used }) {
  const percent = limit > 0 ? Math.round((used / limit) * 100) : 0;
  let color = "green";
  if (percent > 80) color = "red";
  else if (percent > 50) color = "yellow";

  return (
    <div className={`bg-${color}-100 rounded shadow p-4 max-w-md mx-auto mb-4`}>
      <h2 className="text-lg font-bold mb-2">Loan Limit</h2>
      <div>
        <span className="font-semibold">Total Limit:</span> ${limit}
      </div>
      <div>
        <span className="font-semibold">Used:</span> ${used}
      </div>
      <div className="mt-2 w-full bg-gray-200 rounded h-4">
        <div
          className={`h-4 rounded bg-${color}-500`}
          style={{ width: `${percent}%`, transition: "width 0.5s" }}
        />
      </div>
      <div className="text-xs text-gray-600 mt-1">{percent}% used</div>
    </div>
  );
}

export default UserLoanLimitCard;
