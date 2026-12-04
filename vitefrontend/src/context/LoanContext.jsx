import React, { createContext, useState, useCallback, useEffect } from "react";
import loanService from "../services/loanService";
import { useAuth } from "./AuthContext";

const LoanContext = createContext(null);

export const LoanProvider = ({ children }) => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, loading: userLoading } = useAuth();

  const fetchLoans = useCallback(
    async (filter = {}) => {
      // Defer fetching if user data is still loading
      if (userLoading) {
        console.debug("User data still loading, deferring loan fetch.");
        // Do not set loading to false here, as a fetch might happen later
        return;
      }

      // If user is null after user data has finished loading, clear loans and set loading to false
      if (!user) {
        console.debug("No user logged in, not fetching loans. Clearing existing loans.");
        setLoans([]);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null); // Clear previous errors before a new fetch
      try {
        console.debug("Fetching loans:", {
          filter,
          userRole: user.role,
          timestamp: new Date().toISOString(),
        });

        let response;
        if (user.role === "admin" || user.role === "staff") {
          response = await loanService.getLoans(filter);
        } else {
          response = await loanService.getMyLoans(filter);
        }

        // Adjust this based on your actual API response structure.
        // It's common for API responses to wrap data in a 'data' key,
        // and sometimes the actual list is within another key like 'loans'.
        const fetchedLoans = response?.data?.loans || response?.loans || response?.data || response;

        if (Array.isArray(fetchedLoans)) {
          setLoans(fetchedLoans);
          console.debug("Loans fetched successfully:", { count: fetchedLoans.length });
        } else {
          console.warn("API response for loans was not an array or expected format:", fetchedLoans);
          setLoans([]); // Default to empty array if response is unexpected
        }
      } catch (err) {
        const errorMessage =
          err.response?.data?.message || err.message || "Unknown error occurred while fetching loans.";
        setError("Failed to fetch loans: " + errorMessage);
        console.error("Fetch Loans Error:", err);
        setLoans([]); // Clear loans on error
      } finally {
        setLoading(false); // Always stop loading, even on error
      }
    },
    [user, userLoading], // Dependencies for useCallback
  );

  // Effect to fetch loans when the user object changes or after initial user loading is complete
  useEffect(() => {
    // This effect runs when user or userLoading changes.
    // We want to fetch loans only when userLoading is false (meaning auth status is determined)
    // and if there's a user logged in. The fetchLoans useCallback already handles the !user case.
    if (!userLoading) {
      fetchLoans();
    }
  }, [user, userLoading, fetchLoans]); // Added fetchLoans to dependencies for safety, though useCallback memoizes it.

  return (
    <LoanContext.Provider value={{ loans, loading, error, fetchLoans }}>
      {children}
    </LoanContext.Provider>
  );
};

export const useLoanContext = () => {
  const context = React.useContext(LoanContext);
  if (!context) {
    throw new Error("useLoanContext must be used within a LoanProvider");
  }
  return context;
};