import React, { useState } from "react";
import api from "../services/api";

function UserLoanStatementDownload({ loanId }) {
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setDownloading(true);
    setMessage("");
    setError("");
    try {
      // Simulate API call for statement download URL
      const res = await api.get(`/loans/${loanId}/statement`);
      const url = res.url || res.statement_url;
      if (url) {
        window.open(url, "_blank");
        setMessage("Statement download started.");
      } else {
        setError("Statement not available.");
      }
    } catch (err) {
      setError("Download failed.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Statement</h2>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={handleDownload}
        disabled={downloading}
      >
        {downloading ? "Downloading..." : "Download Statement"}
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </div>
  );
}

export default UserLoanStatementDownload;
