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
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBoundary from "./ErrorBoundary";
import LogoutListener from "../components/LogoutListener";
import "../styles/global.css";

// Lazy-loaded pages
const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const HomePage = lazy(() => import("../pages/HomePage"));
const LoanPage = lazy(() => import("../pages/user/LoanPage"));
const AdminPage = lazy(() => import("../pages/admin/AdminPage"));
const UnauthorizedPage = lazy(() => import("../pages/auth/UnauthorizedPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const SignupPage = lazy(() => import("../pages/auth/SignupPage"));
const UserDashboard = lazy(() => import("../pages/user/UserDashboard"));

// React Query DevTools (only in development)
const ReactQueryDevtools =
  process.env.NODE_ENV === "development"
    ? lazy(() =>
        import("@tanstack/react-query-devtools").then((module) => ({
          default: module.ReactQueryDevtools,
        }))
      )
    : () => null; // No-op component in production

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error) => {
        if ([401, 403].includes(error?.response?.status)) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: false,
    },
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
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition"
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
                <div className="app-container">
                  <Suspense fallback={<LoadingSpinner fullPage />}>
                    <Routes>
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupPage />} />
                      <Route path="/unauthorized" element={<UnauthorizedPage />} />

                      {/* Protected Routes */}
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

                      {/* 404 */}
                      <Route path="/404" element={<NotFoundPage />} />
                      <Route path="*" element={<Navigate to="/404" replace />} />
                    </Routes>
                  </Suspense>
                </div>

                {/* DevTools only in development */}
                {process.env.NODE_ENV === "development" && (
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