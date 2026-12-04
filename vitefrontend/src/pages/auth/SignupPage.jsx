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
    <div className="container">
      <h1>SIX3ZERO Loan Management System</h1>
      <div className="auth-card">
        <div className="auth-title">Sign Up</div>
        <Formik
          initialValues={{ email: "", name: "", password: "" }}
          validationSchema={SignupSchema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            try {
              await authService.register(values);
              navigate("/login", {
                state: { message: "Registration successful!" },
              });
            } catch (err) {
              const msg =
                err.response?.data?.message ||
                err.message ||
                "Registration failed.";
              setStatus(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, status }) => (
            <Form style={{ width: "100%" }}>
              {status && <div className="error">{status}</div>}

              <div className="input-group">
                <label htmlFor="email">Email</label>
                <Field type="email" id="email" name="email" />
                <ErrorMessage name="email" className="error" component="div" />
              </div>

              <div className="input-group">
                <label htmlFor="name">Name</label>
                <Field type="text" id="name" name="name" />
                <ErrorMessage name="name" className="error" component="div" />
              </div>

              <div className="input-group">
                <label htmlFor="password">Password</label>
                <Field type="password" id="password" name="password" />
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