import axios from "axios";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import validator from "./validators";
import { addUser, removeUser } from "./userSlice";
import base_url, { errorMessage } from "./config";
import PhotoPicker from "./PhotoPicker";
import { uploadPhoto } from "./photo";
import { useDemoLogin } from "./useDemoLogin";

const Login = () => {
  const location = useLocation();
  const user = useSelector((store) => store.user);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLogin, setIsLogin] = useState(location.state?.mode !== "signup");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Optional photo chosen on the sign-up form, uploaded right after the account is made.
  const [photo, setPhoto] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const demo = useDemoLogin();
  // After logging in, go back to the page that asked for it.
  const returnTo = location.state?.from || "/";

  // The navbar's "Log in" / "Sign up" buttons switch the form even when already here.
  const mode = location.state?.mode;
  useEffect(() => {
    if (mode) {
      setIsLogin(mode !== "signup");
      setError("");
    }
  }, [mode, location.key]);

  const validateLoginForm = () => {
    if (!email.trim()) return "Email is required";
    if (!validator.isEmail(email.trim())) return "Please enter a valid email";
    if (!password) return "Password is required";
    return "";
  };

  const validateSignupForm = () => {
    const first = firstName.trim();
    const last = lastName.trim();
    if (!first) return "First name is required";
    if (first.length < 3) return "First name must be at least 3 characters";
    if (first.length > 50) return "First name cannot exceed 50 characters";
    if (!last) return "Last name is required";
    if (last.length < 3) return "Last name must be at least 3 characters";
    if (last.length > 50) return "Last name cannot exceed 50 characters";
    const loginProblem = validateLoginForm();
    if (loginProblem) return loginProblem;
    if (!validator.isStrongPassword(password)) {
      return "Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and a symbol";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = isLogin ? validateLoginForm() : validateSignupForm();
    setError(problem);
    if (problem) return;

    setSubmitting(true);
    try {
      const res = isLogin
        ? await axios.post(base_url + "/login", { email: email.trim(), password })
        : await axios.post(base_url + "/signup", {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            email: email.trim(),
            password,
          });
      dispatch(removeUser()); // clear anything cached from a previous user
      dispatch(addUser(res.data));

      let photoError = "";
      if (!isLogin && photo) {
        try {
          dispatch(addUser(await uploadPhoto(photo)));
        } catch (err) {
          // The account exists; the photo can be added again from the profile page.
          photoError = errorMessage(err, "Your account is ready, but the photo didn't upload.");
        }
      }
      navigate(isLogin ? returnTo : "/profile/view", {
        replace: true,
        state: isLogin ? undefined : { welcome: true, photoError: photoError || undefined },
      });
    } catch (err) {
      setError(errorMessage(err, isLogin ? "Login failed" : "Signup failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsLogin((value) => !value);
    setError("");
  };

  // Already logged in (and not in the middle of submitting): nothing to do here.
  if (user && !submitting) return <Navigate to="/" replace />;

  return (
    <div className="flex justify-center items-center py-12 px-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="fieldset bg-base-200 border-base-300 rounded-box w-full max-w-xs border p-4"
      >
        <h1 className="fieldset-legend flex justify-center text-3xl">
          {isLogin ? "Login" : "Sign up"}
        </h1>

        {!isLogin && (
          <>
            <span className="label">Profile photo (optional)</span>
            <PhotoPicker
              user={{ first_name: firstName || "?", last_name: lastName }}
              currentSrc={null}
              onPick={(blob) => setPhoto(blob)}
              onRemove={() => setPhoto(null)}
              busy={submitting}
            />
            <label className="label" htmlFor="first-name">First Name</label>
            <input
              id="first-name"
              type="text"
              autoComplete="given-name"
              value={firstName}
              className="input"
              placeholder="First Name"
              onChange={(e) => setFirstName(e.target.value)}
            />
            <label className="label" htmlFor="last-name">Last Name</label>
            <input
              id="last-name"
              type="text"
              autoComplete="family-name"
              value={lastName}
              className="input"
              placeholder="Last Name"
              onChange={(e) => setLastName(e.target.value)}
            />
          </>
        )}

        <label className="label" htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          className="input"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="label" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          value={password}
          className="input"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-error text-sm mt-2" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary mt-4" disabled={submitting || demo.loading}>
          {submitting ? "Please wait…" : isLogin ? "Login" : "Create account"}
        </button>
        <button type="button" className="mt-3 link link-hover text-sm" onClick={switchMode}>
          {isLogin ? "New here? Create an account" : "Already have an account? Log in"}
        </button>

        <div className="divider text-xs opacity-70 my-2">or</div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={demo.start}
          disabled={submitting || demo.loading}
        >
          {demo.loading && <span className="loading loading-spinner loading-sm" />}
          Try the demo account
        </button>
        {demo.error && (
          <p className="text-error text-sm mt-2" role="alert">
            {demo.error}
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;
