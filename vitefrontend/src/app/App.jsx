// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\app\App.jsx
import { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "../context/AuthContext";
import { LoanProvider } from "../context/LoanContext";
import { NotificationProvider } from "../context/NotificationContext";
import ProtectedRoute from "../components/ProtectedRoute";
import GuestRoute from "../components/GuestRoute"; // ✅ NEW
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBoundary from "./ErrorBoundary";
import LogoutListener from "../components/LogoutListener";
import Navbar from "../components/Navbar";

const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const HomePage = lazy(() => import("../pages/HomePage"));
const LoanPage = lazy(() => import("../pages/user/LoanPage"));
const LoanDetailsPage = lazy(() => import("../pages/user/LoanDetailsPage"));
const AdminPage = lazy(() => import("../pages/admin/AdminPage"));
const UnauthorizedPage = lazy(() => import("../pages/auth/UnauthorizedPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const SignupPage = lazy(() => import("../pages/auth/SignupPage"));
const UserDashboard = lazy(() => import("../pages/user/UserDashboard"));
const VerifyEmailPage = lazy(() => import("../pages/auth/VerifyEmailPage")); // ✅ NEW

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then((module) => ({
        default: module.ReactQueryDevtools,
      }))
    )
  : () => null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: (failureCount, error) => {
        if ([401, 403].includes(error?.response?.status)) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: { retry: false },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="text-center p-8 bg-white rounded-lg shadow-lg">
              <h1 className="text-2xl font-bold text-red-600 mb-4">
                Something went wrong
              </h1>
              <p className="text-gray-600 mb-6">
                Please refresh the page or try again later.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Refresh Page
              </button>
            </div>
          </div>
        }
      >
        <NotificationProvider>
          <AuthProvider>
            <LoanProvider>
              <Router>
                <LogoutListener />
                <Navbar />
                <div className="app-container">
                  <Suspense fallback={<LoadingSpinner fullPage />}>
                    <Routes>
                      {/* Public routes (redirect to dashboard if logged in) */}
                      <Route
                        path="/login"
                        element={
                          <GuestRoute>
                            <LoginPage />
                          </GuestRoute>
                        }
                      />
                      <Route
                        path="/signup"
                        element={
                          <GuestRoute>
                            <SignupPage />
                          </GuestRoute>
                        }
                      />
                      <Route path="/unauthorized" element={<UnauthorizedPage />} />
                      <Route path="/verify/:token" element={<VerifyEmailPage />} />

                      {/* Protected routes */}
                      <Route
                        path="/"
                        element={
                          <ProtectedRoute>
                            <HomePage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/loans"
                        element={
                          <ProtectedRoute>
                            <LoanPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/loans/:id"
                        element={
                          <ProtectedRoute>
                            <LoanDetailsPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute roles={["admin"]}>
                            <AdminPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute>
                            <UserDashboard />
                          </ProtectedRoute>
                        }
                      />

                      <Route path="/404" element={<NotFoundPage />} />
                      <Route path="*" element={<Navigate to="/404" replace />} />
                    </Routes>
                  </Suspense>
                </div>

                {import.meta.env.DEV && (
                  <Suspense fallback={null}>
                    <ReactQueryDevtools initialIsOpen={false} position="bottom-right" />
                  </Suspense>
                )}
              </Router>
            </LoanProvider>
          </AuthProvider>
        </NotificationProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;