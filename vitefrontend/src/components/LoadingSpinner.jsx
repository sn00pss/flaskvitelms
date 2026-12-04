import React from "react";

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-gray-700" // Added text color for consistency
      role="status" // Indicates to assistive technologies that the content is being updated
      aria-live="polite" // Announces updates to assistive technologies when they occur
    >
      <div className="w-12 h-12 border-4 border-red-400 border-t-transparent rounded-full animate-spin" />
      <p className="mt-4">{message}</p> {/* Removed redundant text-gray-700 here */}
    </div>
  );
};

export default LoadingSpinner;