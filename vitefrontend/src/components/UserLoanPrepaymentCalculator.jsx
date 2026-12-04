import React, { useState } from "react";

function UserLoanPrepaymentCalculator({
  principal,
  interestRate,
  remainingMonths,
}) {
  const [prepayAmount, setPrepayAmount] = useState("");
  const [savings, setSavings] = useState(null);

  const calculateSavings = (e) => {
    e.preventDefault();
    if (!prepayAmount || prepayAmount <= 0) return;
    // Simple calculation: savings = interest on prepaid principal for remaining months
    const monthlyRate = interestRate / 100 / 12;
    const savedInterest = prepayAmount * monthlyRate * remainingMonths;
    setSavings(savedInterest.toFixed(2));
  };

  return (
    <form
      className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4"
      onSubmit={calculateSavings}
    >
      <h2 className="text-lg font-bold mb-2">Prepayment Calculator</h2>
      <div>
        <span className="font-semibold">Principal Remaining:</span> ${principal}
      </div>
      <div>
        <span className="font-semibold">Interest Rate:</span> {interestRate}%
      </div>
      <div>
        <span className="font-semibold">Months Left:</span> {remainingMonths}
      </div>
      <label className="block mt-4 mb-2">Prepayment Amount</label>
      <input
        type="number"
        min="1"
        max={principal}
        value={prepayAmount}
        onChange={(e) => setPrepayAmount(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Calculate Savings
      </button>
      {savings !== null && (
        <div className="mt-4 text-green-700 font-semibold">
          Estimated Interest Saved: ${savings}
        </div>
      )}
    </form>
  );
}

export default UserLoanPrepaymentCalculator;
