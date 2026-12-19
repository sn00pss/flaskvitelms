// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\ForgotPasswordPage.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import authService from "../../services/authService";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const Schema = Yup.object().shape({
    email: Yup.string().email("Please enter a valid email").required("Email is required"),
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-red-50 via-white to-gray-100 px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-red-800 mb-8 text-center tracking-tight">
        Forgot Password
      </h1>

      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-red-100">
        {sent ? (
          <div className="text-center">
            <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded mb-4">
              If that email exists, a reset link has been sent. Please check your inbox.
            </div>
            <Link
              to="/login"
              className="inline-block bg-linear-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-semibold py-2 px-6 rounded-lg shadow transition"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <Formik
            initialValues={{ email: "" }}
            validationSchema={Schema}
            onSubmit={async (values, { setSubmitting, setStatus }) => {
              setStatus("");
              setSubmitting(true);
              try {
                await authService.requestPasswordReset(values.email);
                setSent(true);
              } catch (err) {
                setStatus(err?.message || "Failed to send reset email.");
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

                <p className="text-gray-600 mb-4 text-sm">
                  Enter your email and we&apos;ll send you a link to reset your password.
                </p>

                <div className="input-group">
                  <label htmlFor="email">Email</label>
                  <Field type="email" id="email" name="email" autoComplete="email" />
                  <ErrorMessage name="email" className="error" component="div" />
                </div>

                <button type="submit" className="button" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Send Reset Link"}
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