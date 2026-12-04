import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div className="w-full max-w-2xl bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-4xl font-bold text-red-700 mb-4 tracking-tight">Welcome to LMS</h1>
        <p className="text-gray-700 mb-6">
          {user
            ? `Hello, ${user.username || user.email}! Manage your loans or administer the system.`
            : "Please log in to access your loans."}
        </p>
        <div className="space-y-4">
          {user && user.role === "admin" && (
            <Link
              to="/admin"
              className="block w-full bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-4 rounded-lg shadow text-center transition"
            >
              Admin Dashboard
            </Link>
          )}
          {user && (
            <Link
              to="/dashboard"
              className="block w-full bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-4 rounded-lg shadow text-center transition"
            >
              My Dashboard
            </Link>
          )}
          {user && (
            <Link
              to="/loans"
              className="block w-full bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-4 rounded-lg shadow text-center transition"
            >
              My Loans
            </Link>
          )}
          {user && (
            <button
              onClick={handleLogout}
              className="block w-full bg-gray-500 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg shadow text-center transition"
            >
              Logout
            </button>
          )}
          {!user && (
            <Link
              to="/login"
              className="block w-full bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-4 rounded-lg shadow text-center transition"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomePage;