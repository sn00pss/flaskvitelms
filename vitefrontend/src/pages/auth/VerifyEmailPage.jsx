// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\VerifyEmailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import authService from "../../services/authService";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useNotification } from "../../context/NotificationContext";

const VerifyEmailPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [verificationStatus, setVerificationStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const verifyUserEmail = async () => {
      if (!token) {
        setVerificationStatus("error");
        setErrorMessage("No verification token found.");
        showNotification("No verification token found.", "error");
        return;
      }
      try {
        const response = await authService.verifyEmail(token);
        if (response?.status === "success") {
          setVerificationStatus("success");
          showNotification(
            "Your email has been successfully verified! You can now log in.",
            "success"
          );
          setTimeout(() => {
            navigate("/login");
          }, 3000);
        } else {
          setVerificationStatus("error");
          const msg = response?.message || "Email verification failed.";
          setErrorMessage(msg);
          showNotification(msg, "error");
        }
      } catch (err) {
        setVerificationStatus("error");
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "An unexpected error occurred during verification.";
        setErrorMessage(msg);
        showNotification(msg, "error");
      }
    };
    verifyUserEmail();
  }, [token, navigate, showNotification]);

  const renderContent = () => {
    switch (verificationStatus) {
      case "loading":
        return <LoadingSpinner message="Verifying your email..." />;
      case "success":
        return (
          <div className="text-center bg-green-50 border border-green-300 text-green-700 px-6 py-6 rounded-2xl shadow mb-4">
            <h2 className="font-extrabold text-2xl mb-2">✅ Email Verified!</h2>
            <p>
              Your email address has been successfully verified.
              <br />
              You can now log in to your account.
            </p>
            <div className="mt-6">
              <Link
                to="/login"
                className="bg-linear-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white font-bold py-2 px-6 rounded-lg shadow transition"
              >
                Go to Login
              </Link>
            </div>
          </div>
        );
      case "error":
        return (
          <div className="text-center bg-red-50 border border-red-300 text-red-700 px-6 py-6 rounded-2xl shadow mb-4">
            <h2 className="font-extrabold text-2xl mb-2">❌ Verification Failed</h2>
            <p>{errorMessage}</p>
            <p className="mt-2">
              Please try again or contact support if the problem persists.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/login"
                className="bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-bold py-2 px-6 rounded-lg shadow transition"
              >
                Go to Login
              </Link>
              <Link
                to="/signup"
                className="bg-gray-200 hover:bg-gray-400 text-gray-800 font-bold py-2 px-6 rounded-lg shadow transition"
              >
                Sign Up Again
              </Link>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-b from-red-50 via-white to-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold text-red-600 mb-4 tracking-tight text-center">
          Verify Your Email
        </h1>
        {renderContent()}
      </div>
    </div>
  );
};

export default VerifyEmailPage;