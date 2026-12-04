import React from "react";

function LoanAmortizationTable({ schedule }) {
  if (!schedule || !schedule.length)
    return <div>No amortization schedule available.</div>;

  return (
    <table className="min-w-full border mt-4">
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
  );
}

export default LoanAmortizationTable;
