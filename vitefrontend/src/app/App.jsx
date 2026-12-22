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
import GuestRoute from "../components/GuestRoute";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBoundary from "./ErrorBoundary";
import LogoutListener from "../components/LogoutListener";
import Navbar from "../components/Navbar";

const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const HomePage = lazy(() => import("../pages/HomePage"));
const LoanPage = lazy(() => import("../pages/user/LoanPage"));
const LoanDetailsPage = lazy(() => import("../pages/user/LoanDetailsPage"));
const AdminPage = lazy(() => import("../pages/admin/AdminPage"));
const ReportsPage = lazy(() => import("../pages/admin/ReportsPage"));
const BorrowerFieldsPage = lazy(() => import("../pages/admin/BorrowerFieldsPage"));
const UnauthorizedPage = lazy(() => import("../pages/auth/UnauthorizedPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const SignupPage = lazy(() => import("../pages/auth/SignupPage"));
const UserDashboard = lazy(() => import("../pages/user/UserDashboard"));
const VerifyEmailPage = lazy(() => import("../pages/auth/VerifyEmailPage"));
const ForgotPasswordPage = lazy(() => import("../pages/auth/ForgotPasswordPage")); // ✅ NEW
const ResetPasswordPage = lazy(() => import("../pages/auth/ResetPasswordPage"));   // ✅ NEW
const BorrowersPage = lazy(() => import("../pages/borrowers/BorrowersPage"));
const BorrowerFormPage = lazy(() => import("../pages/borrowers/BorrowerFormPage"));
const BorrowerDetailPage = lazy(() => import("../pages/borrowers/BorrowerDetailPage"));
const LoanApplyPage = lazy(() => import("../pages/loans/LoanApplyPage"));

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
                      {/* Public routes (GuestRoute redirects if logged in) */}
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
                      <Route
                        path="/forgot-password"
                        element={
                          <GuestRoute>
                            <ForgotPasswordPage />
                          </GuestRoute>
                        }
                      />
                      <Route
                        path="/reset-password/:token"
                        element={<ResetPasswordPage />}
                      />
                      <Route path="/unauthorized" element={<UnauthorizedPage />} />

                      {/* Verify route matches email_service.py: /verify-email/<token> */}
                      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
                      {/* Also keep /verify/:token as legacy alias */}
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
                        path="/loans/apply"
                        element={
                          <ProtectedRoute roles={["admin", "staff"]}>
                            <LoanApplyPage />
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
                        path="/admin/reports"
                        element={
                          <ProtectedRoute roles={["admin"]}>
                            <ReportsPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/borrower-fields"
                        element={
                          <ProtectedRoute roles={["admin"]}>
                            <BorrowerFieldsPage />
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
                      <Route
                        path="/borrowers"
                        element={
                          <ProtectedRoute roles={["admin", "staff"]}>
                            <BorrowersPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/borrowers/new"
                        element={
                          <ProtectedRoute roles={["admin", "staff"]}>
                            <BorrowerFormPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/borrowers/:id"
                        element={
                          <ProtectedRoute roles={["admin", "staff"]}>
                            <BorrowerDetailPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/borrowers/:id/edit"
                        element={
                          <ProtectedRoute roles={["admin", "staff"]}>
                            <BorrowerFormPage />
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