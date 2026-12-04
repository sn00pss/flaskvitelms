import React from "react";
import loanService from "../services/loanService";

function CSVExportButton() {
  const handleExport = async () => {
    try {
      const blob = await loanService.exportLoansCSV();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "loans.csv");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert("Failed to export CSV: " + err.message);
    }
  };

  return (
    <button
      className="bg-blue-600 text-white px-4 py-2 rounded"
      onClick={handleExport}
    >
      Export Loans CSV
    </button>
  );
}

export default CSVExportButton;
