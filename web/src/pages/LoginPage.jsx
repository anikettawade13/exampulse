import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="tb-section">
        <div className="tb-container tb-auth-wrap">
          <div className="tb-card tb-auth-card">
            <span className="tb-kicker">ASPIRANT LOGIN</span>
            <h1>Welcome Back</h1>
            <p className="tb-muted-sm">
              Sign in to access your saved target exam, Mistake Vault, and practice desk.
            </p>

            {error && <div className="tb-alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="tb-form">
              <label className="tb-field">
                <span>Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label className="tb-field">
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </label>

              <button
                type="submit"
                className="tb-btn tb-btn-solid tb-btn-block tb-btn-lg"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Log In"}
              </button>
            </form>

            <p className="tb-auth-footer">
              New to ExamPulse? <Link to="/signup">Create a free aspirant account</Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}