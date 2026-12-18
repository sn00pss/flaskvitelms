// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\UnauthorizedPage.jsx
import React from "react";
import { Link } from "react-router-dom";

function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div
        className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl text-center"
        role="alert"
        aria-label="Unauthorized Access"
      >
        <div className="mb-4">
          <span className="inline-block text-5xl font-extrabold text-red-700">403</span>
        </div>
        <h2 className="text-2xl font-bold text-red-500 mb-3">Unauthorized</h2>
        <p className="text-lg text-gray-700 mb-6">
          You don't have permission to access this page.
        </p>
        <Link
          to="/"
          className="inline-block bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-6 rounded-lg shadow transition"
        >
          Return to Home
        </Link>
        <div className="mt-4 text-sm text-gray-400">
          If you think this is a mistake, please contact support.
        </div>
      </div>
    </div>
  );
}

export default UnauthorizedPage;