import React from "react";

function RepaymentReminder({ dueDate, amount }) {
  const daysLeft = Math.ceil(
    (new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24),
  );
  let color = "green";
  if (daysLeft <= 3) color = "yellow";
  if (daysLeft < 0) color = "red";

  return (
    <div className={`p-4 rounded shadow bg-${color}-100 mb-4`}>
      <div className="font-bold">
        {daysLeft < 0
          ? `Overdue by ${Math.abs(daysLeft)} day(s)!`
          : `Payment due in ${daysLeft} day(s)`}
      </div>
      <div>
        Amount Due: <span className="font-semibold">${amount}</span>
      </div>
      <div>
        Due Date:{" "}
        <span className="font-semibold">
          {new Date(dueDate).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}

export default RepaymentReminder;
