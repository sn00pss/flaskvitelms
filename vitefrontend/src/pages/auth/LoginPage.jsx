// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\LoginPage.jsx
import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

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

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginSchema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus("");
            setSubmitting(true);
            try {
              await login(values);
              navigate("/dashboard");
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
          {({ isSubmitting, status }) => (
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
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}