import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, FileText, Trophy } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="tb-section tb-hero">
      <div className="tb-container tb-hero-grid">
        <div className="tb-hero-copy">
          <span className="tb-kicker">ALL-IN-ONE EXAM PREPARATION DESK</span>
          <h1 className="tb-hero-title">
            One Platform for Mock Tests, Official Current Affairs &amp; Active Recall.
          </h1>
          <p className="tb-hero-lead">
            Practice exam-grade test series across Banking, Regulatory, SSC, and UPSC—paired
            with daily PIB &amp; RBI gazette briefs stripped of noise.
          </p>

          <div className="tb-hero-cta-row">
            <Link to="/test-series" className="tb-btn tb-btn-solid tb-btn-lg">
              Explore Test Series <ArrowRight size={16} />
            </Link>
            <Link to="/current-affairs" className="tb-btn tb-btn-outline tb-btn-lg">
              Read Today&apos;s Gazette
            </Link>
          </div>
        </div>

        <aside className="tb-hero-ledger">
          <div className="tb-ledger-head">PLATFORM BENCHMARKS</div>
          <div className="tb-stat-row">
            <FileText size={18} />
            <div>
              <strong>450+ Full &amp; Sectional Mocks</strong>
              <span>Updated to 2026 exam patterns</span>
            </div>
          </div>
          <div className="tb-stat-row">
            <ShieldCheck size={18} />
            <div>
              <strong>100% Official Primary Sources</strong>
              <span>PIB, RBI, SEBI &amp; Gazette verified</span>
            </div>
          </div>
          <div className="tb-stat-row">
            <Trophy size={18} />
            <div>
              <strong>Automated Mistake Vault</strong>
              <span>Turn weak topics into custom re-tests</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}