import React, { useRef, useState } from "react";

function AdminLoanImportPanel({ onImport }) {
  const fileInput = useRef();
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setFileName(e.target.files[0]?.name || "");
    setMessage("");
    setError("");
  };

  const handleImport = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const file = fileInput.current.files[0];
    if (!file) {
      setError("Please select a CSV file.");
      return;
    }
    try {
      // Simulate import (replace with real API call if needed)
      await new Promise((res) => setTimeout(res, 1000));
      setMessage("Loans imported!");
      if (onImport) onImport(file);
    } catch {
      setError("Import failed.");
    }
  };

  return (
    <form
      className="p-4 bg-white rounded shadow max-w-md mb-4"
      onSubmit={handleImport}
    >
      <label className="block mb-2 font-semibold">Import Loans (CSV)</label>
      <input
        type="file"
        ref={fileInput}
        accept=".csv"
        onChange={handleFileChange}
        className="mb-2"
      />
      {fileName && (
        <div className="text-xs text-gray-600 mb-2">Selected: {fileName}</div>
      )}
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Import
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminLoanImportPanel;
