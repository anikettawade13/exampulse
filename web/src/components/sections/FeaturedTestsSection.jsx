import { Link } from "react-router-dom";
import { CheckCircle2, Clock, HelpCircle } from "lucide-react";
import { FEATURED_TESTS } from "../../data/platformData";

export default function FeaturedTestsSection() {
  return (
    <section className="border-y border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Practice Arena
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Featured Mock Test Series
            </h2>
          </div>
          <Link
            to="/test-series"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors self-start sm:self-auto"
          >
            Open Full Test Studio
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_TESTS.map((test) => (
            <article
              key={test.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-all hover:border-indigo-300 hover:bg-white hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
                    {test.stream}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    {test.freeCount} Free Tests
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900">
                  {test.title}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
                    {test.totalTests} Total Tests
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-indigo-500" />
                    {test.duration}
                  </span>
                </div>

                <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600">
                  {test.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/test-series"
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition-colors"
              >
                Attempt Free Mock
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
