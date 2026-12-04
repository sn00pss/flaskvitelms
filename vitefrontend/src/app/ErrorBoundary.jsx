import React, { Component } from "react";
// Consider importing `authService` if you want to explicitly clear session on critical auth errors
// import authService from "@/services/authService";

class ErrorBoundary extends Component {
  state = {
    error: null,
  };

  // Called after an error has been thrown by a descendant component.
  // Updates the state to show the fallback UI.
  static getDerivedStateFromError(error) {
    console.error("Error caught by getDerivedStateFromError:", error);
    return { error };
  }

  // Called after an error has been thrown by a descendant component.
  // This is used for logging error information.
  componentDidCatch(error, errorInfo) {
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
    // You could send the error to an error reporting service here (e.g., Sentry, Bugsnag)
  }

  // Resets the error state, allowing the boundary to re-render its children.
  // This is useful for providing a "Try Again" button.
  resetError = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    const { children, fallback, onReset } = this.props; // onReset prop allows external control of reset

    if (error) {
      // Determine if it's an authentication-related error
      // Using .includes() is a good start, but consider more specific error codes/types from your API
      const isAuthError =
        error.message?.includes("Session expired") || // From your api.js interceptor
        error.message?.includes("Unauthorized") ||
        error.message?.includes("Invalid credentials") ||
        error.message?.includes("Please log in again."); // From your authService refreshToken

      // If a custom fallback component is provided, render it
      if (fallback) {
        return React.cloneElement(fallback, {
          error: error,
          resetError: this.resetError, // Pass the reset function to the fallback
          isAuthError: isAuthError,
        });
      }

      // Default error UI
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
          <div className="floating-container bg-red-50 p-8 rounded-lg shadow-lg text-center relative">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Oops! Something went wrong.
            </h2>
            <p className="text-gray-700 mb-6">
              {error.message || "An unexpected error occurred."}
            </p>
            {isAuthError ? (
              // For authentication errors, redirect to login page
              <button
                onClick={() => {
                  // Optionally clear session here explicitly if not already done by authService/api interceptor
                  // authService.clearSession();
                  window.location.assign("/login");
                }}
                className="bg-red-400 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded"
              >
                Go to Login
              </button>
            ) : (
              // For other errors, provide an option to refresh or reset
              <button
                // Use the provided onReset prop if available, otherwise default to page reload or internal reset
                onClick={onReset || this.resetError || (() => window.location.reload())}
                className="bg-red-400 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded"
              >
                {onReset || this.resetError ? "Try Again" : "Refresh Page"}
              </button>
            )}
            {/* If the reflection is a visual effect, keep it. If it's meant for content, adjust. */}
            <div className="reflection"></div>
          </div>
        </div>
      );
    }

    // If no error, render the children as normal
    return children;
  }
}

export default ErrorBoundary;