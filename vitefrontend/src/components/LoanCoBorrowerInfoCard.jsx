import React from "react";

function LoanCoBorrowerInfoCard({ coBorrower }) {
  if (!coBorrower) return <div>No co-borrower information provided.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Co-Borrower Information</h2>
      <div>
        <span className="font-semibold">Name:</span> {coBorrower.name}
      </div>
      <div>
        <span className="font-semibold">Email:</span> {coBorrower.email}
      </div>
      <div>
        <span className="font-semibold">Phone:</span> {coBorrower.phone}
      </div>
      <div>
        <span className="font-semibold">Relationship:</span>{" "}
        {coBorrower.relationship}
      </div>
      {coBorrower.documentUrl && (
        <div className="mt-2">
          <a
            href={coBorrower.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View Co-Borrower Document
          </a>
        </div>
      )}
    </div>
  );
}

export default LoanCoBorrowerInfoCard;
