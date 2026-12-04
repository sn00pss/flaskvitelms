import React, { useState } from "react";

function LoanFilterBar({ onFilter }) {
  const [status, setStatus] = useState("");
  const [borrowerId, setBorrowerId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({
      status,
      borrower_id: borrowerId,
      start_date: startDate,
      end_date: endDate,
    });
  };

  return (
    <form className="flex flex-wrap gap-2 mb-4" onSubmit={handleSubmit}>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border p-2 rounded"
      >
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="paid">Paid</option>
      </select>
      <input
        type="text"
        placeholder="Borrower ID"
        value={borrowerId}
        onChange={(e) => setBorrowerId(e.target.value)}
        className="border p-2 rounded"
      />
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        className="border p-2 rounded"
      />
      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        className="border p-2 rounded"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Filter
      </button>
    </form>
  );
}

export default LoanFilterBar;
