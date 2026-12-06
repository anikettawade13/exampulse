import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [targetExam, setTargetExam] = useState("Banking/RBI");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signup({ name, email, password, targetExam });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="tb-section">
        <div className="tb-container tb-auth-wrap">
          <div className="tb-card tb-auth-card">
            <span className="tb-kicker">CREATE ACCOUNT</span>
            <h1>Start Your Aspirant Desk</h1>
            <p className="tb-muted-sm">
              Set your primary exam track and keep your Mistake Vault organized.
            </p>

            {error && <div className="tb-alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="tb-form">
              <label className="tb-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>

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
                  placeholder="Create a password"
                  required
                />
              </label>

              <label className="tb-field">
                <span>Primary Target Exam</span>
                <select
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                >
                  <option value="Banking/RBI">Banking/RBI</option>
                  <option value="UPSC">UPSC</option>
                  <option value="SSC">SSC</option>
                  <option value="State PSC">State PSC</option>
                </select>
              </label>

              <button
                type="submit"
                className="tb-btn tb-btn-solid tb-btn-block tb-btn-lg"
                disabled={submitting}
              >
                {submitting ? "Creating account..." : "Create Free Pass"}
              </button>
            </form>

            <p className="tb-auth-footer">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}