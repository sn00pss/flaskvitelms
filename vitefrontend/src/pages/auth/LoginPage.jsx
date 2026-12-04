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
    <div className="container">
      <h1>SIX3ZERO Loan Management System</h1>
      <div className="auth-card">
        <div className="auth-title">Log In</div>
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
                <Field type="email" id="email" name="email" autoComplete="email" />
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
                <ErrorMessage name="password" component="div" className="error" />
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