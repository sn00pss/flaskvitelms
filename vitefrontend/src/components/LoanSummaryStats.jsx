// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\components\LoanSummaryStats.jsx
import React from "react";

function LoanSummaryStats({ schedule = [], loan = null }) {
  if (!loan) return null;

  // Prefer real-time backend-computed values if available
  const principal = Number(loan.amount ?? 0);
  const totalInterest = Number(loan.total_interest ?? 0);
  const totalOwed = Number(loan.total_owed ?? principal + totalInterest);
  const totalPaid = Number(loan.total_paid ?? 0);
  const remaining = Number(loan.remaining_balance ?? Math.max(totalOwed - totalPaid, 0));
  const progress = Number(loan.progress_percent ?? (totalOwed > 0 ? (totalPaid / totalOwed) * 100 : 0));

  // Monthly payment from schedule (first row) or simple fallback
  const monthlyPayment =
    schedule.length > 0 ? Number(schedule[0].payment ?? 0) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-xl shadow p-4">
        <div className="text-xs text-gray-500 uppercase mb-1">Monthly Payment</div>
        <div className="text-xl font-bold text-red-600">
          ₱{monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className="text-xs text-gray-500">{loan.term_months} months</div>
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <div className="text-xs text-gray-500 uppercase mb-1">Total Paid</div>
        <div className="text-xl font-bold text-green-700">
          ₱{totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className="text-xs text-gray-500">
          {progress.toFixed(2)}% repaid
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <div className="text-xs text-gray-500 uppercase mb-1">Total Interest</div>
        <div className="text-xl font-bold text-purple-700">
          ₱{totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className="text-xs text-gray-500">Amortized</div>
      </div>

      <div className="bg-white rounded-xl shadow p-4">
        <div className="text-xs text-gray-500 uppercase mb-1">Remaining Balance</div>
        <div className="text-xl font-bold text-orange-600">
          ₱{remaining.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className="text-xs text-gray-500">
          of ₱{totalOwed.toLocaleString(undefined, { minimumFractionDigits: 2 })} owed
        </div>
      </div>
    </div>
  );
}

export default LoanSummaryStats;