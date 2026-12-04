import React, { useState } from "react";
import api from "../services/api";

function UserLoanFeedbackForm({ loanId, onSubmitted }) {
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      await api.post(`/loans/${loanId}/feedback`, { feedback, rating });
      setMessage("Feedback submitted!");
      setFeedback("");
      setRating(5);
      if (onSubmitted) onSubmitted();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Loan Feedback</h2>
      <label className="block mb-2">Your Feedback</label>
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="border p-2 w-full mb-4"
        rows={3}
        required
      />
      <label className="block mb-2">Rating</label>
      <select
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="border p-2 w-full mb-4"
      >
        {[5, 4, 3, 2, 1].map((val) => (
          <option key={val} value={val}>
            {val} Star{val > 1 ? "s" : ""}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default UserLoanFeedbackForm;
