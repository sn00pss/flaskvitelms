// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\components\Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null; // don't show when logged out

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="font-bold text-red-700 text-lg">
            SIX3ZERO LMS
          </Link>
          <Link to="/dashboard" className="text-gray-700 hover:text-red-600">
            Dashboard
          </Link>
          <Link to="/loans" className="text-gray-700 hover:text-red-600">
            My Loans
          </Link>
          {(user.role === "admin" || user.role === "staff") && (
            <Link to="/borrowers" className="text-gray-700 hover:text-red-600">
              Borrowers
            </Link>
          )}
          {user.role === "admin" && (
            <Link to="/admin" className="text-gray-700 hover:text-red-600">
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 hidden sm:inline">
            {user.email}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-1.5 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;