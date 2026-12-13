import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-extrabold text-white">
                ExamPulse
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Focused exam preparation for Indian IT Officer, Banking, Regulatory,
              SSC, and Civil Services aspirants—powered by official PIB, RBI, and
              SEBI feeds.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Exam Tracks
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/exams" className="hover:text-white transition-colors">
                  IT Officer (SEBI IT / IBPS SO / NIC)
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-white transition-colors">
                  Banking &amp; Regulatory (RBI / NABARD)
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-white transition-colors">
                  SSC &amp; Railways (CGL / CHSL / RRB)
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-white transition-colors">
                  UPSC CSE &amp; State PSC
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Study Tools
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link to="/current-affairs" className="hover:text-white transition-colors">
                  Daily Broadsheet Gazette
                </Link>
              </li>
              <li>
                <Link to="/test-series" className="hover:text-white transition-colors">
                  Mock Test Studio &amp; Mistake Vault
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Aspirant Streak Dashboard
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Editorial Charter &amp; Sources
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Verified Feeds
            </h4>
            <p className="mt-3 text-sm text-slate-400">
              Automated daily pipeline ingesting PIB India, RBI Press Releases,
              RBI Notifications, SEBI Bulletins, and The Hindu—deduplicated across
              editions.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 ExamPulse Education Platform</span>
          <span>Zero Noise · High-Yield Preparation</span>
        </div>
      </div>
    </footer>
  );
}
