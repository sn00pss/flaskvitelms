import React, { useState } from "react";

function calculateAmortization(principal, rate, months) {
  const monthlyRate = rate / 100 / 12;
  const payment =
    (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  let balance = principal;
  const schedule = [];
  for (let i = 1; i <= months; i++) {
    const interest = balance * monthlyRate;
    const principalPaid = payment - interest;
    balance -= principalPaid;
    schedule.push({
      month: i,
      payment: payment.toFixed(2),
      principal: principalPaid.toFixed(2),
      interest: interest.toFixed(2),
      balance: balance > 0 ? balance.toFixed(2) : "0.00",
    });
  }
  return schedule;
}

function UserLoanAmortizationSimulator() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [months, setMonths] = useState("");
  const [schedule, setSchedule] = useState(null);

  const handleSimulate = (e) => {
    e.preventDefault();
    if (principal && rate && months) {
      setSchedule(
        calculateAmortization(Number(principal), Number(rate), Number(months)),
      );
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Amortization Simulator</h2>
      <form className="mb-4 flex flex-wrap gap-2" onSubmit={handleSimulate}>
        <input
          type="number"
          placeholder="Principal"
          value={principal}
          onChange={(e) => setPrincipal(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="number"
          placeholder="Interest Rate (%)"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="number"
          placeholder="Months"
          value={months}
          onChange={(e) => setMonths(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Simulate
        </button>
      </form>
      {schedule && (
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead>
              <tr>
                <th>Month</th>
                <th>Payment</th>
                <th>Principal</th>
                <th>Interest</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.month}</td>
                  <td>${row.payment}</td>
                  <td>${row.principal}</td>
                  <td>${row.interest}</td>
                  <td>${row.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UserLoanAmortizationSimulator;
