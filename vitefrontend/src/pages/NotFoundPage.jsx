// NotFoundPage.jsx and UnauthorizedPage.jsx have nearly identical structure
import React from "react";
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl text-center">
        <h1 className="text-5xl font-extrabold text-red-700 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-red-500 mb-4">Page Not Found</h2>
        <p className="text-lg text-gray-700 mb-6">
          The page you're looking for doesn’t exist.
        </p>
        <Link
          to="/"
          className="inline-block bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-6 rounded-lg shadow transition"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;

// Use same style for UnauthorizedPage.jsx, just change title and description.