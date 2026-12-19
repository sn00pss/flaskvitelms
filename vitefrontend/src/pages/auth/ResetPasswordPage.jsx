// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\ResetPasswordPage.jsx
import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import authService from "../../services/authService";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);

  const Schema = Yup.object().shape({
    password: Yup.string()
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Must include an uppercase letter")
      .matches(/[a-z]/, "Must include a lowercase letter")
      .matches(/[0-9]/, "Must include a number")
      .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Please confirm your password"),
  });

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-red-50 via-white to-gray-100 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">Invalid Reset Link</h2>
          <p className="text-gray-600 mb-6">No reset token was provided.</p>
          <Link
            to="/forgot-password"
            className="inline-block bg-linear-to-r from-red-500 to-red-700 text-white font-semibold py-2 px-6 rounded-lg"
          >
            Request a New Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-red-50 via-white to-gray-100 px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-red-800 mb-8 text-center tracking-tight">
        Reset Password
      </h1>

      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-red-100">
        {done ? (
          <div className="text-center">
            <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded mb-4">
              Password reset successful! You can now log in with your new password.
            </div>
            <button
              onClick={() => navigate("/login", { replace: true })}
              className="inline-block bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-6 rounded-lg shadow transition"
            >
              Go to Login
            </button>
          </div>
        ) : (
          <Formik
            initialValues={{ password: "", confirmPassword: "" }}
            validationSchema={Schema}
            onSubmit={async (values, { setSubmitting, setStatus }) => {
              setStatus("");
              setSubmitting(true);
              try {
                await authService.resetPassword(token, values.password);
                setDone(true);
              } catch (err) {
                setStatus(err?.message || "Failed to reset password.");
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
                  <label htmlFor="password">New Password</label>
                  <Field
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="new-password"
                  />
                  <ErrorMessage name="password" className="error" component="div" />
                </div>

                <div className="input-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <Field
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    autoComplete="new-password"
                  />
                  <ErrorMessage
                    name="confirmPassword"
                    className="error"
                    component="div"
                  />
                </div>

                <button type="submit" className="button" disabled={isSubmitting}>
                  {isSubmitting ? "Resetting..." : "Reset Password"}
                </button>

                <div className="auth-link">
                  <Link to="/login">Back to Login</Link>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </div>
  );
}