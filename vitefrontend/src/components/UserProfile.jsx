import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext"; // Use useAuth for user context
import userService from "../services/userService"; // Assuming userService handles profile updates
import { useNotification } from "../context/NotificationContext"; // For showing notifications

function UserProfile() {
  // Use useAuth to get the current user and refreshUser function
  const { user, refreshUser } = useAuth();
  const { showNotification } = useNotification(); // Get showNotification from context

  // Initialize form state from user prop, or with empty strings if user is null (e.g., initial render)
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Effect to update form state if the user object changes (e.g., after a login)
  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email });
    }
  }, [user]); // Re-run when the 'user' object changes

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Assuming userService.updateUser is the correct service call
      // You need to pass the user ID if your API expects it for updating a specific user
      await userService.updateUser(user.id, form); // Pass user.id and form data
      await refreshUser(); // Refresh user data in AuthContext to reflect changes
      showNotification("Profile updated successfully!", "success"); // Show success notification
    } catch (err) {
      // The error object might have different structures from API.js
      const errorMessage = err.message || "Failed to update profile.";
      showNotification(errorMessage, "error"); // Show error notification
      console.error("Profile update error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    // Optionally render a loading state or a message if user data is not yet available
    return <div className="text-center text-gray-500">Loading user profile...</div>;
  }

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Your Profile</h2>
      <label htmlFor="name" className="block mb-2 text-gray-700">Name</label>
      <input
        id="name"
        name="name"
        value={form.name}
        onChange={handleChange}
        className="border border-gray-300 p-2 w-full rounded-md focus:ring focus:ring-red-200 focus:border-red-400 mb-4"
        disabled={isSubmitting} // Disable input while submitting
      />
      <label htmlFor="email" className="block mb-2 text-gray-700">Email</label>
      <input
        id="email"
        name="email"
        type="email" // Use type="email" for email inputs
        value={form.email}
        onChange={handleChange}
        className="border border-gray-300 p-2 w-full rounded-md focus:ring focus:ring-red-200 focus:border-red-400 mb-4"
        disabled={isSubmitting} // Disable input while submitting
      />
      <button
        type="submit"
        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition duration-300 ease-in-out"
        disabled={isSubmitting} // Disable button while submitting
      >
        {isSubmitting ? "Updating..." : "Update Profile"}
      </button>
      {/* Notifications are now handled by NotificationContext, so removed local message/error */}
    </form>
  );
}

export default UserProfile;