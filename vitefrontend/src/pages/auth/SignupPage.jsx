// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\auth\SignupPage.jsx
import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import authService from "../../services/authService";

function SignupPage() {
  const navigate = useNavigate();

  const SignupSchema = Yup.object().shape({
    name: Yup.string().min(3, "Name is too short").required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string()
      .min(8, "At least 8 characters")
      .matches(/[A-Z]/, "Must include an uppercase letter")
      .matches(/[a-z]/, "Must include a lowercase letter")
      .matches(/[0-9]/, "Must include a number")
      .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Please confirm your password"),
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
          initialValues={{ email: "", name: "", password: "", confirmPassword: "" }}
          validationSchema={SignupSchema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus("");
            setSubmitting(true);
            try {
              await authService.register({
                email: values.email,
                name: values.name,
                password: values.password,
              });
              navigate("/login", {
                state: { message: "Registration successful! Please check your email to verify your account." },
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
                <label htmlFor="name">Name</label>
                <Field type="text" id="name" name="name" autoComplete="name" />
                <ErrorMessage name="name" className="error" component="div" />
              </div>

              <div className="input-group">
                <label htmlFor="email">Email</label>
                <Field type="email" id="email" name="email" autoComplete="email" />
                <ErrorMessage name="email" className="error" component="div" />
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