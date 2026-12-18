// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\LoginPage.jsx
import React from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const flashMessage = location.state?.message;
  const from = location.state?.from || "/dashboard";

  const LoginSchema = Yup.object().shape({
    email: Yup.string()
      .email("Please enter a valid email")
      .required("Email is required"),
    password: Yup.string().required("Password is required"),
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-red-50 via-white to-gray-100 px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-red-800 mb-8 text-center tracking-tight">
        SIX3ZERO Loan Management System
      </h1>

      <div className="auth-card w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-red-100">
        <div className="auth-title text-xl font-semibold text-red-700 text-center mb-6">
          Log In
        </div>

        {flashMessage && (
          <div
            className="bg-green-50 border border-green-300 text-green-700 px-4 py-2 rounded mb-4 text-sm"
            aria-live="polite"
          >
            {flashMessage}
          </div>
        )}

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginSchema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus("");
            setSubmitting(true);
            try {
              await login(values);
              navigate(from, { replace: true });
            } catch (err) {
              const errorMessage =
                err?.message ||
                err?.response?.data?.error ||
                err?.response?.data?.message ||
                "Login failed. Please try again.";
              setStatus(errorMessage);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, status, setStatus, handleChange }) => (
            <Form style={{ width: "100%" }}>
              {status && (
                <div className="error" aria-live="polite">
                  {status}
                </div>
              )}

              <div className="input-group">
                <label htmlFor="email">Email</label>
                <Field
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  onChange={(e) => {
                    handleChange(e);
                    if (status) setStatus("");
                  }}
                />
                <ErrorMessage name="email" component="div" className="error" />
              </div>

              <div className="input-group">
                <label htmlFor="password">Password</label>
                <Field
                  type="password"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  onChange={(e) => {
                    handleChange(e);
                    if (status) setStatus("");
                  }}
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="error"
                />
              </div>

              <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log In"}
              </button>

              <div className="auth-link">
                Don&apos;t have an account? <Link to="/signup">Sign up</Link>
              </div>

              {/* Uncomment once /forgot-password page exists */}
              {/* <div className="auth-link mt-2 text-sm">
                <Link to="/forgot-password">Forgot password?</Link>
              </div> */}
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}