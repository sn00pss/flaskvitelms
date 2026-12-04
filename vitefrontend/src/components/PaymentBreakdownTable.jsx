import React from "react";

function PaymentBreakdownTable({ breakdown }) {
  if (!breakdown || !breakdown.length)
    return <div>No payment breakdown available.</div>;

  return (
    <table className="min-w-full border mt-4">
      <thead>
        <tr>
          <th>Payment #</th>
          <th>Date</th>
          <th>Principal</th>
          <th>Interest</th>
          <th>Total Payment</th>
          <th>Remaining Balance</th>
        </tr>
      </thead>
      <tbody>
        {breakdown.map((row, idx) => (
          <tr key={idx}>
            <td>{row.number}</td>
            <td>{row.date}</td>
            <td>${row.principal}</td>
            <td>${row.interest}</td>
            <td>${row.total}</td>
            <td>${row.balance}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default PaymentBreakdownTable;
