import React from "react";

function UserLoanDocumentHistory({ documents }) {
  if (!documents || !documents.length) return <div>No documents found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Document History</h2>
      <ul>
        {documents.map((doc) => (
          <li key={doc.id} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{doc.name}</span> ({doc.type})
            </div>
            <div className="text-xs text-gray-400">
              {new Date(doc.uploaded_at).toLocaleString()}
            </div>
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              View / Download
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanDocumentHistory;
