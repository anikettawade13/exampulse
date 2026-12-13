import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Newspaper,
  ShieldCheck,
  Trophy,
} from "lucide-react";

export default function HeroSection({ itemsCount = 0 }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-900 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.14),transparent_42%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-200">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              2026–2027 Competitive Exam Desk
            </span>

            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Crack IT Officer, Banking &amp; Civil Services Without Study Noise.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Combine timed CBT mock practice, automated Mistake Vault revision, and our
              signature broadsheet Current Affairs Gazette sourced directly from PIB,
              RBI, and SEBI.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/test-series"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-colors"
              >
                <span>Start Mock Practice</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/current-affairs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-white/5 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition-colors"
              >
                <Newspaper className="h-4 w-4 text-amber-300" />
                <span>Open Broadsheet Gazette</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Zero Ad Clutter
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Non-Repeated Daily Feed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Free Monthly PDF Compendiums
              </span>
            </div>
          </div>

          {/* Right Benchmark Panel */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                  Live Platform Benchmarks
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Updated Daily
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3.5 rounded-xl bg-white/5 p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-white">
                      {itemsCount > 0 ? `${itemsCount} Unique Briefs Loaded` : "40+ Daily Exam Briefs"}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Deduplicated across days with Recall Blur &amp; Static GK DNA
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl bg-white/5 p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-white">100% Primary Official Feeds</p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      PIB India, RBI Press Releases, SEBI Bulletins &amp; The Hindu
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl bg-white/5 p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                    <Trophy className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-white">Mistake Vault &amp; CBT Drills</p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      0.25 negative marking toggle, timed sessions &amp; cloud streak sync
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
