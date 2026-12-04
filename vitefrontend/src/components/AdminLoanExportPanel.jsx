import React from "react";
import CSVExportButton from "./CSVExportButton";

function AdminLoanExportPanel() {
  return (
    <div className="bg-white rounded shadow p-4 mb-4 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold">Export Loans</h2>
        <p className="text-sm text-gray-600">
          Download all loan data as CSV for reporting or backup.
        </p>
      </div>
      <CSVExportButton />
    </div>
  );
}

export default AdminLoanExportPanel;
