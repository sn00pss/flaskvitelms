import React from "react";

function LoanGuarantorInfoCard({ guarantor }) {
  if (!guarantor) return <div>No guarantor information provided.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-2">Guarantor Information</h2>
      <div>
        <span className="font-semibold">Name:</span> {guarantor.name}
      </div>
      <div>
        <span className="font-semibold">Email:</span> {guarantor.email}
      </div>
      <div>
        <span className="font-semibold">Phone:</span> {guarantor.phone}
      </div>
      <div>
        <span className="font-semibold">Relationship:</span>{" "}
        {guarantor.relationship}
      </div>
      {guarantor.documentUrl && (
        <div className="mt-2">
          <a
            href={guarantor.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View Guarantee Document
          </a>
        </div>
      )}
    </div>
  );
}

export default LoanGuarantorInfoCard;
