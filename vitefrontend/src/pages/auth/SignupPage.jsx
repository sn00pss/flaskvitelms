// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\SignupPage.jsx
import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import authService from "../../services/authService";

function SignupPage() {
  const navigate = useNavigate();

  const SignupSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Required"),
    name: Yup.string().min(3, "Too short").required("Required"),
    password: Yup.string().min(6, "Min 6 chars").required("Required"),
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-red-50 via-white to-gray-100 px-4 py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-red-800 mb-8 text-center tracking-tight">
        SIX3ZERO Loan Management System
      </h1>

      <div className="auth-card w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-red-100">
        <div className="auth-title text-xl font-semibold text-red-700 text-center mb-6">
          Sign Up
        </div>

        <Formik
          initialValues={{ email: "", name: "", password: "" }}
          validationSchema={SignupSchema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus("");
            setSubmitting(true);
            try {
              await authService.register(values);
              navigate("/login", {
                state: { message: "Registration successful!" },
              });
            } catch (err) {
              const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Registration failed.";
              setStatus(msg);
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
                <Field type="email" id="email" name="email" autoComplete="email" />
                <ErrorMessage name="email" className="error" component="div" />
              </div>

              <div className="input-group">
                <label htmlFor="name">Name</label>
                <Field type="text" id="name" name="name" autoComplete="name" />
                <ErrorMessage name="name" className="error" component="div" />
              </div>

              <div className="input-group">
                <label htmlFor="password">Password</label>
                <Field
                  type="password"
                  id="password"
                  name="password"
                  autoComplete="new-password"
                />
                <ErrorMessage name="password" className="error" component="div" />
              </div>

              <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting ? "Signing up..." : "Sign Up"}
              </button>

              <div className="auth-link">
                Already have an account? <Link to="/login">Log in</Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default SignupPage;