import { Link } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage({ items, mistakeVault, selectedExam }) {
  const { user } = useAuth();

  return (
    <MainLayout>
      <section className="tb-section">
        <div className="tb-container">
          <span className="tb-kicker">PROTECTED ASPIRANT DESK</span>
          <h1>Welcome, {user?.name || "Aspirant"}</h1>
          <p className="tb-muted-sm">
            Signed in as {user?.email} · Primary Track: {user?.targetExam || selectedExam}
          </p>

          <div className="tb-card-grid-3 tb-mt-lg">
            <div className="tb-card">
              <span className="tb-kicker">DAILY GAZETTE</span>
              <h2>{items.length} Briefs Ready</h2>
              <p>Latest structured briefs from official feeds.</p>
              <Link to="/current-affairs" className="tb-btn tb-btn-outline">
                Open Current Affairs
              </Link>
            </div>

            <div className="tb-card">
              <span className="tb-kicker">MISTAKE VAULT</span>
              <h2>{mistakeVault.length} Saved Topics</h2>
              <p>Review missed topics in a focused re-test.</p>
              <Link to="/test-series" className="tb-btn tb-btn-solid">
                Go to Test Series
              </Link>
            </div>

            <div className="tb-card">
              <span className="tb-kicker">EXAM TARGET</span>
              <h2>{selectedExam}</h2>
              <p>Active filter across tests and current affairs.</p>
              <Link to="/exams" className="tb-btn tb-btn-outline">
                Browse Exam Streams
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}