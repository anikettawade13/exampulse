import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="tb-footer">
      <div className="tb-container tb-footer-grid">
        <div>
          <div className="tb-footer-brand">EXAMPULSE PREP &amp; GAZETTE</div>
          <p className="tb-footer-note">
            Structured mock test series, official PIB/RBI/SEBI current affairs briefs, and
            active-recall revision tools designed for serious Indian competitive exam aspirants.
          </p>
        </div>

        <div>
          <h4 className="tb-footer-head">Exam Portals</h4>
          <ul className="tb-footer-list">
            <li><Link to="/exams">Banking &amp; Insurance (IBPS / SBI)</Link></li>
            <li><Link to="/exams">Regulatory Bodies (RBI / SEBI / NABARD)</Link></li>
            <li><Link to="/exams">SSC &amp; Railways (CGL / CHSL / RRB)</Link></li>
            <li><Link to="/exams">UPSC &amp; State PSC</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="tb-footer-head">Platform</h4>
          <ul className="tb-footer-list">
            <li><Link to="/test-series">Mock Test Series</Link></li>
            <li><Link to="/current-affairs">Daily Current Affairs</Link></li>
            <li><Link to="/about">About Our Methodology</Link></li>
            <li><Link to="/dashboard">Aspirant Dashboard</Link></li>
          </ul>
        </div>
      </div>

      <div className="tb-footer-bottom">
        <div className="tb-container tb-footer-bottom-row">
          <span>© 2026 ExamPulse Education · Broadsheet Edition</span>
          <span>Zero Noise · High-Yield Preparation</span>
        </div>
      </div>
    </footer>
  );
}