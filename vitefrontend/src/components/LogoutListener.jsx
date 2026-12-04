// SIX3ZERO-LMS/vitefrontend/src/components/LogoutListener.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function LogoutListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleLogout = () => {
      console.debug("Auth logout event received, navigating to /login.");
      navigate("/login", { replace: true });
    };

    // Add event listener for the custom 'auth-logout' event
    window.addEventListener("auth-logout", handleLogout);

    // Cleanup function: remove the event listener when the component unmounts
    return () => {
      window.removeEventListener("auth-logout", handleLogout);
      console.debug("Auth logout event listener removed.");
    };
  }, [navigate]); // navigate is stable, but including it is good practice for exhaustive deps

  return null; // This component doesn't render any UI
}

export default LogoutListener;