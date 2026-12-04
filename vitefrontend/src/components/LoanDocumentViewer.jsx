import React from "react";

function LoanDocumentViewer({ documentUrl, fileName }) {
  if (!documentUrl) return <div>No document available.</div>;

  const isPdf = fileName?.toLowerCase().endsWith(".pdf");

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Document</h2>
      {isPdf ? (
        <iframe
          src={documentUrl}
          title="Loan Document"
          width="100%"
          height="500px"
          className="border"
        />
      ) : (
        <a
          href={documentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          Download {fileName || "Document"}
        </a>
      )}
    </div>
  );
}

export default LoanDocumentViewer;
