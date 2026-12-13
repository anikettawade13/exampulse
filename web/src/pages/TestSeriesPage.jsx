import { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { FEATURED_TESTS } from "../data/platformData";

const EXAM_FILTERS = ["All", "Banking/RBI", "UPSC", "SSC", "State PSC"];

function formatTimer(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function TestSeriesPage({
  items = [],
  filteredItems = [],
  selectedExam = "All",
  setSelectedExam,
  selectedCategory = "All",
  setSelectedCategory,
  mistakeVault = [],
  setMistakeVault,
  onRecordMistake,
}) {
  const [poolMode, setPoolMode] = useState("filtered");
  const [questionLimit, setQuestionLimit] = useState(5);
  const [negativeMarking, setNegativeMarking] = useState(true);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Live timer while test is in progress
  useEffect(() => {
    if (activeQuestions.length === 0 || submitted) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [activeQuestions.length, submitted]);

  const availableQuestions = useMemo(() => {
    const sourcePool =
      poolMode === "vault"
        ? items.filter((item) => mistakeVault.includes(item.title))
        : filteredItems;

    const flat = [];
    sourcePool.forEach((item, itemIdx) => {
      (item.mcqs || []).forEach((mcq, qIdx) => {
        if (!mcq?.question || !Array.isArray(mcq?.options)) return;
        flat.push({
          id: `${itemIdx}-${qIdx}-${mcq.question.slice(0, 18)}`,
          briefTitle: item.title,
          category: item.category,
          question: mcq.question,
          options: mcq.options,
          answer: mcq.answer,
          explanation: mcq.explanation,
        });
      });
    });
    return flat;
  }, [items, filteredItems, poolMode, mistakeVault]);

  const startTest = (customPool = availableQuestions) => {
    const shuffled = [...customPool].sort(() => Math.random() - 0.5);
    const chosen =
      questionLimit === "all"
        ? shuffled
        : shuffled.slice(0, Number(questionLimit));
    setActiveQuestions(chosen);
    setAnswers({});
    setSubmitted(false);
    setElapsedSec(0);
  };

  const launchFeaturedPack = (stream) => {
    setSelectedExam(stream);
    setSelectedCategory("All");
    setPoolMode("filtered");
    const matchingBriefs = items.filter(
      (item) => stream === "All" || (item.exam_tags || []).includes(stream)
    );
    const packQuestions = [];
    matchingBriefs.forEach((item, itemIdx) => {
      (item.mcqs || []).forEach((mcq, qIdx) => {
        if (!mcq?.question || !Array.isArray(mcq?.options)) return;
        packQuestions.push({
          id: `${itemIdx}-${qIdx}-${mcq.question.slice(0, 18)}`,
          briefTitle: item.title,
          category: item.category,
          question: mcq.question,
          options: mcq.options,
          answer: mcq.answer,
          explanation: mcq.explanation,
        });
      });
    });
    startTest(packQuestions.length > 0 ? packQuestions : availableQuestions);
  };

  const handleSelect = (qId, option) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: option }));
  };

  const handleSubmitTest = () => {
    activeQuestions.forEach((q) => {
      if (answers[q.id] !== q.answer) {
        onRecordMistake(q.briefTitle);
      }
    });
    setSubmitted(true);
  };

  const answeredCount = activeQuestions.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const correctCount = activeQuestions.filter(
    (q) => answers[q.id] === q.answer
  ).length;
  const wrongCount = activeQuestions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.answer
  ).length;
  const skippedCount = activeQuestions.length - answeredCount;
  const netScore = negativeMarking
    ? Number((correctCount - wrongCount * 0.25).toFixed(2))
    : correctCount;
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <MainLayout>
      {/* Top Banner & Featured Packs */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            CBT Mock Test Studio
          </span>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Practice Tests &amp; Mistake Vault
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Attempt timed exam drills generated directly from official PIB, RBI,
            and SEBI briefs. Every wrong or skipped question automatically feeds
            your Mistake Vault.
          </p>

          {/* Exam Filter Ribbon */}
          <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
            {EXAM_FILTERS.map((exam) => {
              const active = selectedExam === exam;
              return (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setSelectedExam(exam)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  {exam}
                </button>
              );
            })}
          </div>

          {/* Quick-Launch Test Packs */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {FEATURED_TESTS.map((pack) => (
              <article
                key={pack.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:border-indigo-300 hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                      {pack.stream}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {pack.freeCount} Free
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-bold text-slate-900">
                    {pack.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {pack.totalTests} Tests · {pack.duration}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => launchFeaturedPack(pack.stream)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Launch Practice Set</span>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Main CBT Workspace */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Sidebar: Test Builder + Mistake Vault */}
          <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Custom Test Builder
                </h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Live Pool: {availableQuestions.length}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Question Source
                  </label>
                  <select
                    value={poolMode}
                    onChange={(e) => setPoolMode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  >
                    <option value="filtered">
                      Current Affairs Pool ({filteredItems.length} briefs)
                    </option>
                    <option value="vault">
                      Mistake Vault Re-Test ({mistakeVault.length} saved topics)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Questions Count
                  </label>
                  <select
                    value={questionLimit}
                    onChange={(e) => setQuestionLimit(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  >
                    <option value={5}>5 Questions (Quick Drill)</option>
                    <option value={10}>10 Questions (Mini Mock)</option>
                    <option value={15}>15 Questions (Sectional)</option>
                    <option value="all">
                      All Available ({availableQuestions.length})
                    </option>
                  </select>
                </div>

                <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm cursor-pointer">
                  <span className="font-semibold text-slate-700">
                    Negative Marking (-0.25)
                  </span>
                  <input
                    type="checkbox"
                    checked={negativeMarking}
                    onChange={(e) => setNegativeMarking(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => startTest()}
                  disabled={availableQuestions.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Generate &amp; Start Test</span>
                </button>
              </div>
            </div>

            {/* Question Palette when session is active */}
            {activeQuestions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Question Palette
                </h3>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {activeQuestions.map((q, idx) => {
                    const picked = answers[q.id];
                    let tone =
                      "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300";
                    if (!submitted && picked) {
                      tone = "border-indigo-600 bg-indigo-600 text-white";
                    } else if (submitted) {
                      if (picked === q.answer) {
                        tone = "border-emerald-600 bg-emerald-600 text-white";
                      } else if (picked) {
                        tone = "border-rose-600 bg-rose-600 text-white";
                      }
                    }
                    return (
                      <a
                        key={q.id}
                        href={`#question-${idx + 1}`}
                        className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-colors ${tone}`}
                      >
                        {idx + 1}
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mistake Vault Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <ShieldAlert className="h-4 w-4 text-rose-500" />
                  Mistake Vault ({mistakeVault.length})
                </span>
                {mistakeVault.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMistakeVault([])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {mistakeVault.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  No missed topics saved yet. Any wrong or skipped questions from
                  mocks or inline gazette MCQs appear here for focused re-tests.
                </p>
              ) : (
                <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-xs text-slate-700">
                  {mistakeVault.map((title, idx) => (
                    <li
                      key={`${title}-${idx}`}
                      className="rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2 font-medium"
                    >
                      {title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          {/* Main Active Quiz Area */}
          <div className="lg:col-span-8">
            {activeQuestions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Award className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
                  Ready to Start a Practice Session
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                  <strong>{availableQuestions.length}</strong> objective MCQs are
                  ready for <strong>{selectedExam}</strong> ({selectedCategory}).
                </p>
                <button
                  type="button"
                  onClick={() => startTest()}
                  disabled={availableQuestions.length === 0}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Start Test Now</span>
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Sticky Session Status Bar */}
                <div className="sticky top-16 z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        {selectedExam} · {answeredCount}/{activeQuestions.length}{" "}
                        Answered
                      </p>
                      <h2 className="font-display text-lg font-extrabold text-slate-900">
                        {submitted ? "Session Scorecard" : "Active Mock Session"}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-sm font-bold text-slate-800">
                        <Clock className="h-4 w-4 text-indigo-600" />
                        {formatTimer(elapsedSec)}
                      </span>
                      {!submitted && (
                        <button
                          type="button"
                          onClick={handleSubmitTest}
                          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 sm:text-sm cursor-pointer"
                        >
                          Submit Test
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (answeredCount / Math.max(1, activeQuestions.length)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Scorecard Banner after Submit */}
                {submitted && (
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:grid-cols-4">
                    <div className="rounded-xl bg-white p-3.5 text-center shadow-2xs">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Net Score
                      </span>
                      <span className="mt-1 block font-display text-2xl font-extrabold text-indigo-700">
                        {netScore} / {activeQuestions.length}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white p-3.5 text-center shadow-2xs">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Accuracy
                      </span>
                      <span className="mt-1 block font-display text-2xl font-extrabold text-emerald-600">
                        {accuracy}%
                      </span>
                    </div>
                    <div className="rounded-xl bg-white p-3.5 text-center shadow-2xs">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Correct / Wrong
                      </span>
                      <span className="mt-1 block font-display text-2xl font-extrabold text-slate-900">
                        <span className="text-emerald-600">{correctCount}</span> /{" "}
                        <span className="text-rose-600">{wrongCount}</span>
                      </span>
                    </div>
                    <div className="rounded-xl bg-white p-3.5 text-center shadow-2xs">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Skipped
                      </span>
                      <span className="mt-1 block font-display text-2xl font-extrabold text-amber-600">
                        {skippedCount}
                      </span>
                    </div>
                  </div>
                )}

                {/* Question Cards */}
                {activeQuestions.map((q, idx) => {
                  const picked = answers[q.id];
                  return (
                    <article
                      id={`question-${idx + 1}`}
                      key={q.id}
                      className="scroll-mt-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-bold text-indigo-700">
                          Q{idx + 1}
                        </span>
                        <span>•</span>
                        <span>{q.category}</span>
                      </div>

                      <p className="mt-3 text-base font-semibold leading-relaxed text-slate-900">
                        {q.question}
                      </p>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const letter = String.fromCharCode(65 + optIdx);
                          let style =
                            "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40";

                          if (!submitted && picked === opt) {
                            style =
                              "border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-600/20";
                          } else if (submitted) {
                            if (opt === q.answer) {
                              style =
                                "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                            } else if (opt === picked) {
                              style =
                                "border-rose-500 bg-rose-50 text-rose-950";
                            } else {
                              style =
                                "border-slate-200 bg-slate-50/40 text-slate-500";
                            }
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleSelect(q.id, opt)}
                              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left text-sm transition-all cursor-pointer disabled:cursor-default ${style}`}
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 text-xs font-bold">
                                {letter}
                              </span>
                              <span className="leading-snug">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                            picked === q.answer
                              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                              : "border-rose-200 bg-rose-50 text-rose-900"
                          }`}
                        >
                          {picked === q.answer ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                          )}
                          <div>
                            <p className="font-bold">
                              {picked === q.answer
                                ? "Correct!"
                                : `Correct Answer: ${q.answer}`}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                              {q.explanation}
                            </p>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}

                {/* Bottom Submit / Restart Button */}
                <div className="flex justify-end pt-2">
                  {!submitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitTest}
                      className="rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
                    >
                      Submit &amp; Evaluate Test
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startTest()}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Generate New Practice Set</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
