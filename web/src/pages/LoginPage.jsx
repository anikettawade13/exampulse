import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { useAuth } from "../context/AuthContext";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.19 7.19 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { isAuthenticated, login, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      if (resetMode) {
        await resetPassword(email);
        setNotice(
          "Password reset link sent! Check your inbox (and spam folder) to set a new password."
        );
        setResetMode(false);
      } else {
        await login({ email, password });
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Unable to complete request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setNotice("");
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <MainLayout>
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
          {/* Left Info Panel (Desktop) */}
          <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-10 text-white lg:col-span-5 lg:flex">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-indigo-200">
                <GraduationCap className="h-6 w-6" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-extrabold leading-tight">
                Pick up right where you left off.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100/80">
                Your daily reading streaks, target exam track, and Mistake Vault sync
                securely across mobile and desktop via Firebase Authentication.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-indigo-100/90">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Cloud-synced Mistake Vault &amp; daily streaks
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Personalized IT Officer &amp; Govt exam desk
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Free access to Monthly Current Affairs PDFs
              </li>
            </ul>
          </div>

          {/* Right Form Panel */}
          <div className="p-6 sm:p-10 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              {resetMode ? "Account Recovery" : "Aspirant Login"}
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {resetMode ? "Reset Your Password" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {resetMode
                ? "Enter your registered email address and we will email you a password reset link."
                : "Sign in to access your Aspirant Desk, streak tracker, and Mistake Vault."}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{notice}</span>
              </div>
            )}

            {!resetMode && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={googleLoading || submitting}
                  className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {googleLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>
                    {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                  </span>
                </button>

                <div className="relative my-6 flex items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    or sign in with email
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className={`space-y-4 ${resetMode ? "mt-6" : ""}`}>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aspirant@example.com"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              {!resetMode && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(true);
                        setError("");
                        setNotice("");
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : resetMode ? (
                  <KeyRound className="h-4 w-4" />
                ) : null}
                <span>
                  {submitting
                    ? resetMode
                      ? "Sending reset link..."
                      : "Signing in..."
                    : resetMode
                    ? "Send Password Reset Link"
                    : "Sign In to My Desk"}
                </span>
              </button>

              {resetMode && (
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError("");
                  }}
                  className="w-full text-center text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Back to Login
                </button>
              )}
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              New to ExamPulse?{" "}
              <Link
                to="/signup"
                className="font-bold text-indigo-600 hover:text-indigo-700"
              >
                Create a free aspirant account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
