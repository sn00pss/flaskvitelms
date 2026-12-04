import React, { useState } from "react";

function UserLoanPrequalificationForm({ onSubmit }) {
  const [income, setIncome] = useState("");
  const [employment, setEmployment] = useState("");
  const [creditScore, setCreditScore] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("Prequalification submitted!");
    if (onSubmit) onSubmit({ income, employment, creditScore });
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Loan Prequalification</h2>
      <label className="block mb-2">Monthly Income ($)</label>
      <input
        type="number"
        min="0"
        value={income}
        onChange={(e) => setIncome(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <label className="block mb-2">Employment Status</label>
      <select
        value={employment}
        onChange={(e) => setEmployment(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      >
        <option value="">Select...</option>
        <option value="employed">Employed</option>
        <option value="self-employed">Self-Employed</option>
        <option value="unemployed">Unemployed</option>
        <option value="student">Student</option>
        <option value="retired">Retired</option>
      </select>
      <label className="block mb-2">Credit Score</label>
      <input
        type="number"
        min="300"
        max="850"
        value={creditScore}
        onChange={(e) => setCreditScore(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Submit
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </form>
  );
}

export default UserLoanPrequalificationForm;
