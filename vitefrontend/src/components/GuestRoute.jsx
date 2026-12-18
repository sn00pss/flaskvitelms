// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\components\GuestRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

/**
 * Wraps public-only pages (login, signup).
 * If the user is already authenticated, redirect to /dashboard.
 */
export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullPage />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}