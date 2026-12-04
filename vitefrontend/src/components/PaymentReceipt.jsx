import React from "react";
import PaymentStatusBadge from "./PaymentStatusBadge";

function PaymentReceipt({ payment }) {
  if (!payment) return null;
  return (
    <div className="bg-white rounded shadow p-6 max-w-md mx-auto mt-4">
      <h2 className="text-xl font-bold mb-2">Payment Receipt</h2>
      <div>
        <span className="font-semibold">Payment ID:</span> {payment.id}
      </div>
      <div>
        <span className="font-semibold">Loan ID:</span> {payment.loan_id}
      </div>
      <div>
        <span className="font-semibold">Amount:</span> ${payment.amount}
      </div>
      <div>
        <span className="font-semibold">Method:</span> {payment.method}
      </div>
      <div>
        <span className="font-semibold">Status:</span>{" "}
        <PaymentStatusBadge status={payment.status} />
      </div>
      <div>
        <span className="font-semibold">Reference:</span>{" "}
        {payment.transaction_reference}
      </div>
      <div>
        <span className="font-semibold">Processed At:</span>{" "}
        {payment.processed_at
          ? new Date(payment.processed_at).toLocaleString()
          : "N/A"}
      </div>
      <div className="text-xs text-gray-400 mt-2">
        Created: {new Date(payment.created_at).toLocaleString()}
      </div>
    </div>
  );
}

export default PaymentReceipt;
