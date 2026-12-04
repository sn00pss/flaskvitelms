import React from "react";

function LoanRefinanceOfferCard({ offer, onAccept }) {
  if (!offer) return <div>No refinance offer available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Refinance Offer</h2>
      <div>
        <span className="font-semibold">New Amount:</span> ${offer.new_amount}
      </div>
      <div>
        <span className="font-semibold">New Interest Rate:</span>{" "}
        {offer.new_interest_rate}%
      </div>
      <div>
        <span className="font-semibold">New Term:</span> {offer.new_term_months}{" "}
        months
      </div>
      <div>
        <span className="font-semibold">Offer Expires:</span>{" "}
        {new Date(offer.expires_at).toLocaleDateString()}
      </div>
      <button
        className="mt-4 bg-green-500 text-white px-4 py-2 rounded"
        onClick={() => onAccept && onAccept(offer)}
      >
        Accept Offer
      </button>
    </div>
  );
}

export default LoanRefinanceOfferCard;
