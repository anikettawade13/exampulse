import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  Layers,
  Search,
  X,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { EXAM_TRACKS, EXAMS_CATALOG } from "../data/examsData";

export default function ExamsPage() {
  const [activeTag, setActiveTag] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const visibleExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXAMS_CATALOG.filter((exam) => {
      const matchesTrack = activeTag === "All" || exam.track === activeTag;
      if (!matchesTrack) return false;
      if (!q) return true;
      return (
        exam.name.toLowerCase().includes(q) ||
        exam.conductor.toLowerCase().includes(q) ||
        exam.track.toLowerCase().includes(q) ||
        exam.pattern.some((line) => line.toLowerCase().includes(q))
      );
    });
  }, [activeTag, searchQuery]);

  return (
    <MainLayout>
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Syllabus &amp; Exam Directory
              </span>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Supported Competitive Exams (2026–2027)
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Detailed selection stages, paper patterns, and tentative 2026–2027
                windows for IT Officer tracks and major Indian government exams.
              </p>
            </div>

            {/* Responsive Search */}
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SEBI IT, IBPS SO, NIC, UPSC..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Horizontally Scrollable Filter Pills on Mobile */}
          <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1">
            {EXAM_TRACKS.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>
            Showing {visibleExams.length}{" "}
            {visibleExams.length === 1 ? "Exam" : "Exams"}
          </span>
          {activeTag !== "All" && <span>Track: {activeTag}</span>}
        </div>

        {visibleExams.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h3 className="text-lg font-bold text-slate-900">
              No matching exams found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search query or switching to &ldquo;All&rdquo; tracks.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTag("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {visibleExams.map((exam) => (
              <article
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      {exam.track}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {exam.dates.frequency}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-extrabold text-slate-900">
                    {exam.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">{exam.conductor}</p>

                  {/* Selection Stages */}
                  <div className="mt-5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Selection Stages</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {exam.stages.map((stage, idx) => (
                        <span
                          key={stage}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
                            {stage}
                          </span>
                          {idx < exam.stages.length - 1 && (
                            <span className="text-slate-300">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Exam Pattern */}
                  <div className="mt-5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Paper Pattern</span>
                    </div>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                      {exam.pattern.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Schedule Box */}
                  <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-800">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>2026–2027 Tentative Schedule</span>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-700 sm:grid-cols-2 sm:gap-3">
                      <div>
                        <span className="font-semibold text-slate-900">
                          Notification:
                        </span>{" "}
                        {exam.dates.notification}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900">
                          Exam Window:
                        </span>{" "}
                        {exam.dates.examWindow}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  <Link
                    to="/test-series"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition-colors sm:text-sm"
                  >
                    <span>Practice Tests</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/current-affairs"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors sm:text-sm"
                  >
                    <span>Read Gazette</span>
                  </Link>
                  <a
                    href={exam.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 sm:text-sm"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
