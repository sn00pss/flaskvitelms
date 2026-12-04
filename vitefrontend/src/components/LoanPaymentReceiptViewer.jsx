import React from "react";

function LoanPaymentReceiptViewer({ receipt }) {
  if (!receipt) return <div>No receipt available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Payment Receipt</h2>
      <div>
        <span className="font-semibold">Receipt ID:</span> {receipt.id}
      </div>
      <div>
        <span className="font-semibold">Loan ID:</span> {receipt.loan_id}
      </div>
      <div>
        <span className="font-semibold">Amount:</span> ${receipt.amount}
      </div>
      <div>
        <span className="font-semibold">Date:</span>{" "}
        {new Date(receipt.created_at).toLocaleString()}
      </div>
      <div>
        <span className="font-semibold">Status:</span> {receipt.status}
      </div>
      {receipt.documentUrl && (
        <div className="mt-2">
          <a
            href={receipt.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View Receipt Document
          </a>
        </div>
      )}
    </div>
  );
}

export default LoanPaymentReceiptViewer;
