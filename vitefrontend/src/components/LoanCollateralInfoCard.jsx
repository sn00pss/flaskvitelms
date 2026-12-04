import React from "react";

function LoanCollateralInfoCard({ collateral }) {
  if (!collateral) return <div>No collateral information provided.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-2">Collateral Information</h2>
      <div>
        <span className="font-semibold">Type:</span> {collateral.type}
      </div>
      <div>
        <span className="font-semibold">Value:</span> ${collateral.value}
      </div>
      <div>
        <span className="font-semibold">Description:</span>{" "}
        {collateral.description}
      </div>
      {collateral.documentUrl && (
        <div className="mt-2">
          <a
            href={collateral.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View Document
          </a>
        </div>
      )}
    </div>
  );
}

export default LoanCollateralInfoCard;
