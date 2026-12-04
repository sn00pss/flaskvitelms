import React, { useState } from "react";

const faqs = [
  {
    question: "How do I apply for a loan?",
    answer:
      "Go to the loan request page, fill out the form, and submit your application.",
  },
  {
    question: "How is my interest rate determined?",
    answer: "Interest rates are based on your credit profile and loan amount.",
  },
  {
    question: "What happens if I miss a payment?",
    answer:
      "Missed payments may result in late fees and affect your credit standing.",
  },
  {
    question: "Can I repay my loan early?",
    answer: "Yes, you can repay your loan early without penalty.",
  },
];

function LoanFAQAccordion() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan FAQs</h2>
      {faqs.map((faq, idx) => (
        <div key={idx} className="mb-2">
          <button
            className="w-full text-left font-semibold py-2 px-3 bg-gray-100 rounded"
            onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
          >
            {faq.question}
          </button>
          {openIdx === idx && (
            <div className="p-3 bg-gray-50 rounded-b">{faq.answer}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export default LoanFAQAccordion;
