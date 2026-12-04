import React, { useState } from "react";

function LoanPaymentSplitEditor({ totalAmount, onSplit }) {
  const [principal, setPrincipal] = useState("");
  const [interest, setInterest] = useState("");
  const [fees, setFees] = useState("");
  const [message, setMessage] = useState("");

  const handleSplit = (e) => {
    e.preventDefault();
    const sum = Number(principal) + Number(interest) + Number(fees);
    if (sum !== Number(totalAmount)) {
      setMessage("Split does not match total amount.");
      return;
    }
    setMessage("Split saved!");
    if (onSplit) onSplit({ principal, interest, fees });
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSplit}
    >
      <h2 className="text-lg font-bold mb-2">Edit Payment Split</h2>
      <div>
        Total Payment Amount:{" "}
        <span className="font-semibold">${totalAmount}</span>
      </div>
      <label className="block mt-4 mb-2">Principal</label>
      <input
        type="number"
        min="0"
        value={principal}
        onChange={(e) => setPrincipal(e.target.value)}
        className="border p-2 w-full mb-2"
        required
      />
      <label className="block mb-2">Interest</label>
      <input
        type="number"
        min="0"
        value={interest}
        onChange={(e) => setInterest(e.target.value)}
        className="border p-2 w-full mb-2"
        required
      />
      <label className="block mb-2">Fees</label>
      <input
        type="number"
        min="0"
        value={fees}
        onChange={(e) => setFees(e.target.value)}
        className="border p-2 w-full mb-4"
        required
      />
      <button
        type="submit"
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        Save Split
      </button>
      {message && (
        <div
          className={`mt-2 ${message.includes("not match") ? "text-red-600" : "text-green-600"}`}
        >
          {message}
        </div>
      )}
    </form>
  );
}

export default LoanPaymentSplitEditor;
