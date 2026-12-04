import React from "react";

function UserLoanComparison({ loans }) {
  if (!loans || loans.length < 2)
    return <div>Choose at least two loans to compare.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-3xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Comparison</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Field</th>
            {loans.map((loan) => (
              <th key={loan.id}>Loan #{loan.id}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Amount</td>
            {loans.map((loan) => (
              <td key={loan.id}>${loan.amount}</td>
            ))}
          </tr>
          <tr>
            <td>Interest Rate</td>
            {loans.map((loan) => (
              <td key={loan.id}>{loan.interest_rate}%</td>
            ))}
          </tr>
          <tr>
            <td>Term</td>
            {loans.map((loan) => (
              <td key={loan.id}>{loan.term_months} mo</td>
            ))}
          </tr>
          <tr>
            <td>Status</td>
            {loans.map((loan) => (
              <td key={loan.id}>{loan.status}</td>
            ))}
          </tr>
          <tr>
            <td>Purpose</td>
            {loans.map((loan) => (
              <td key={loan.id}>{loan.purpose}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default UserLoanComparison;
