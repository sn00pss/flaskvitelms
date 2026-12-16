import React from "react";

/**
 * Summary stats derived from the amortization schedule.
 * Usage: <LoanSummaryStats schedule={schedule} loan={loan} />
 */
function LoanSummaryStats({ schedule = [], loan = null }) {
  if (!schedule || schedule.length === 0) {
    return null;
  }

  const totals = schedule.reduce(
    (acc, row) => ({
      payment: acc.payment + row.payment,
      principal: acc.principal + row.principal,
      interest: acc.interest + row.interest,
    }),
    { payment: 0, principal: 0, interest: 0 }
  );

  const monthlyPayment = schedule[0].payment;
  const termMonths = schedule.length;
  const lastBalance = schedule[schedule.length - 1].balance;

  const stats = [
    {
      label: "Monthly Payment",
      value: `₱${monthlyPayment.toFixed(2)}`,
      color: "text-red-600",
      subtext: `${termMonths} months`,
    },
    {
      label: "Total Payment",
      value: `₱${totals.payment.toFixed(2)}`,
      color: "text-gray-900",
      subtext: "Principal + interest",
    },
    {
      label: "Total Interest",
      value: `₱${totals.interest.toFixed(2)}`,
      color: "text-orange-600",
      subtext: "Cost of borrowing",
    },
    {
      label: "Principal",
      value: `₱${totals.principal.toFixed(2)}`,
      color: "text-green-700",
      subtext: loan?.purpose ? `For: ${loan.purpose}` : "Amount borrowed",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="bg-white p-3 rounded-lg shadow-sm border border-red-100"
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide">
            {s.label}
          </div>
          <div className={`text-lg font-bold font-mono ${s.color}`}>
            {s.value}
          </div>
          <div className="text-xs text-gray-400">{s.subtext}</div>
        </div>
      ))}
      {lastBalance > 0.01 && (
        <div className="col-span-2 md:col-span-4 bg-yellow-50 p-2 rounded text-yellow-800 text-sm">
          ⚠️ Warning: schedule ends with balance ₱{lastBalance.toFixed(2)} — should be ₱0.00.
        </div>
      )}
    </div>
  );
}

export default LoanSummaryStats;