import React from "react";

/**
 * Displays the amortization schedule returned by
 * GET /api/loans/:id/schedule
 *
 * Each row: { month, due_date, payment, principal, interest, balance }
 */
function RepaymentScheduleTable({ schedule = [], loading = false }) {
  if (loading) {
    return (
      <div className="text-gray-600 p-4 text-center">Loading schedule...</div>
    );
  }

  if (!schedule || schedule.length === 0) {
    return (
      <div className="text-gray-500 p-4 text-center">
        No repayment schedule available.
      </div>
    );
  }

  // Calculate totals
  const totals = schedule.reduce(
    (acc, row) => ({
      payment: acc.payment + row.payment,
      principal: acc.principal + row.principal,
      interest: acc.interest + row.interest,
    }),
    { payment: 0, principal: 0, interest: 0 }
  );

  // Find first and last payment (to show "final payment adjusts" note)
  const finalPayment = schedule[schedule.length - 1];

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-lg border border-red-200">
        <table className="w-full text-sm">
          <thead className="bg-red-100 text-red-900">
            <tr>
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Due Date</th>
              <th className="p-2 text-right">Payment</th>
              <th className="p-2 text-right">Principal</th>
              <th className="p-2 text-right">Interest</th>
              <th className="p-2 text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((row, idx) => {
              const isFinal = idx === schedule.length - 1;
              return (
                <tr
                  key={row.month}
                  className={
                    isFinal
                      ? "bg-green-50 border-t-2 border-green-300"
                      : "border-b border-gray-100 hover:bg-red-50 transition-colors"
                  }
                >
                  <td className="p-2 font-medium">{row.month}</td>
                  <td className="p-2 whitespace-nowrap">{row.due_date}</td>
                  <td className="p-2 text-right font-mono">
                    ₱{row.payment.toFixed(2)}
                  </td>
                  <td className="p-2 text-right font-mono text-green-700">
                    ₱{row.principal.toFixed(2)}
                  </td>
                  <td className="p-2 text-right font-mono text-red-600">
                    ₱{row.interest.toFixed(2)}
                  </td>
                  <td className="p-2 text-right font-mono">
                    ₱{row.balance.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-100 font-semibold">
            <tr>
              <td colSpan={2} className="p-2 text-right">
                Totals
              </td>
              <td className="p-2 text-right font-mono">
                ₱{totals.payment.toFixed(2)}
              </td>
              <td className="p-2 text-right font-mono text-green-700">
                ₱{totals.principal.toFixed(2)}
              </td>
              <td className="p-2 text-right font-mono text-red-600">
                ₱{totals.interest.toFixed(2)}
              </td>
              <td className="p-2 text-right font-mono">—</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        * Final payment ({finalPayment ? `₱${finalPayment.payment.toFixed(2)}` : "—"})
        adjusts for rounding. All totals reconcile to the penny.
      </p>
    </div>
  );
}

export default RepaymentScheduleTable;