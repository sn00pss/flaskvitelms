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
      if (userLoading) return;

      if (!user) {
        setLoans([]);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        let fetchedLoans;
        if (user.role === "admin" || user.role === "staff") {
          fetchedLoans = await loanService.getLoans(filter, true);
        } else {
          fetchedLoans = await loanService.getMyLoans(filter);
        }

        setLoans(Array.isArray(fetchedLoans) ? fetchedLoans : []);
      } catch (err) {
        setError("Failed to fetch loans: " + (err.message || "Unknown error"));
        setLoans([]);
      } finally {
        setLoading(false);
      }
    },
    [user, userLoading],
  );

  // Only re-fetch when user ID changes or auth loads finish
  useEffect(() => {
    if (!userLoading) {
      fetchLoans();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, userLoading]);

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