import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Flame,
  List,
  Menu,
  RefreshCw,
  Target,
  X,
  XCircle,
} from "lucide-react";

function MathPart({ part }) {
  if (typeof part === "string" || typeof part === "number") {
    return <span>{part}</span>;
  }

  if (Array.isArray(part)) {
    return (
      <>
        {part.map((sub, i) => (
          <MathPart key={i} part={sub} />
        ))}
      </>
    );
  }

  // Stacked fraction: numerator over clean horizontal line over denominator
  if (part && "num" in part && "den" in part) {
    return (
      <span className="mx-1.5 inline-flex flex-col items-center align-middle leading-tight">
        <span className="border-b-2 border-slate-800 px-2 pb-0.5 text-center">
          <MathPart part={part.num} />
        </span>
        <span className="px-2 pt-0.5 text-center">
          <MathPart part={part.den} />
        </span>
      </span>
    );
  }

  // Square root with real top overbar
  if (part && "sqrt" in part) {
    return (
      <span className="mx-1 inline-flex items-center align-middle">
        <span className="text-lg font-bold leading-none">√</span>
        <span className="border-t-2 border-slate-800 px-1.5 pt-0.5 leading-tight">
          <MathPart part={part.sqrt} />
        </span>
      </span>
    );
  }

  // Superscript (e.g., b²)
  if (part && "base" in part && "sup" in part) {
    return (
      <span>
        <MathPart part={part.base} />
        <sup className="ml-0.5 text-xs font-bold">{part.sup}</sup>
      </span>
    );
  }

  return null;
}

function FormulaDisplay({ item }) {
  // Supports structured visual math lines OR plain string fallback
  const lines = item.lines || (item.formula ? [[item.formula]] : []);

  return (
    <div className="mt-2 space-y-2.5 rounded-r-md border-l-4 border-emerald-600 bg-slate-50 px-4 py-3.5 text-[15px] font-semibold text-slate-900 overflow-x-auto">
      {lines.map((line, idx) => (
        <div key={idx} className="flex flex-wrap items-center leading-relaxed">
          <MathPart part={line} />
        </div>
      ))}
    </div>
  );
}

export default function TopicWorkspace({
  track,
  topic,
  liveModules,
  onSelectTopic,
  onBackToHub,
  onRecordMistake,
}) {
  const [mode, setMode] = useState("read");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [revealedExamples, setRevealedExamples] = useState({});
  const [quizTableMode, setQuizTableMode] = useState(false);
  const [revealedCells, setRevealedCells] = useState({});

  // Practice state
  const [question, setQuestion] = useState(() =>
    topic ? topic.generateQuestion() : null
  );
  const [selectedOption, setSelectedOption] = useState(null);
  const [stats, setStats] = useState({ attempted: 0, correct: 0, streak: 0 });
  const [seconds, setSeconds] = useState(0);

  const { prevTopic, nextTopic } = useMemo(() => {
    const liveList = track.topics.filter((t) => Boolean(liveModules[t.id]));
    const idx = topic ? liveList.findIndex((t) => t.id === topic.id) : -1;
    return {
      prevTopic: idx > 0 ? liveList[idx - 1] : null,
      nextTopic:
        idx >= 0 && idx < liveList.length - 1 ? liveList[idx + 1] : null,
    };
  }, [track, topic, liveModules]);

  useEffect(() => {
    setMode("read");
    setMobileMenuOpen(false);
    setRevealedExamples({});
    setQuizTableMode(false);
    setRevealedCells({});
    setQuestion(topic ? topic.generateQuestion() : null);
    setSelectedOption(null);
    setStats({ attempted: 0, correct: 0, streak: 0 });
    setSeconds(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [topic]);

  useEffect(() => {
    if (!topic || mode !== "practice" || selectedOption !== null)
      return undefined;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [topic, mode, selectedOption]);

  const loadNextQuestion = () => {
    if (!topic) return;
    setQuestion(topic.generateQuestion());
    setSelectedOption(null);
    setSeconds(0);
  };

  const handleChooseOption = (opt) => {
    if (!topic || !question || selectedOption !== null) return;
    setSelectedOption(opt);
    const isCorrect = opt === question.answer;

    setStats((prev) => ({
      attempted: prev.attempted + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      streak: isCorrect ? prev.streak + 1 : 0,
    }));

    if (!isCorrect && onRecordMistake) {
      onRecordMistake(`${topic.title} · ${question.pattern}`);
    }
  };

  const isAnswerColumn = (colIndex, colCount) => {
    if (colCount === 4) return colIndex === 1 || colIndex === 3;
    return colIndex === colCount - 1;
  };

  const accuracy =
    stats.attempted > 0
      ? Math.round((stats.correct / stats.attempted) * 100)
      : 0;

  const renderSidebarLinks = () => (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onBackToHub}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>All Subjects</span>
      </button>

      <h2 className="border-b border-slate-200 pb-2.5 text-sm font-bold text-slate-900">
        {track.title}
      </h2>

      <nav className="mt-2 space-y-0.5" aria-label="Subject Topics">
        {track.topics.map((item, idx) => {
          const isLive = Boolean(liveModules[item.id]);
          const isActive = topic?.id === item.id;

          if (!isLive) {
            return (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-r-md px-3 py-2 text-xs text-slate-400"
              >
                <span className="truncate">
                  {idx + 1}. {item.title}
                </span>
                <span className="ml-2 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                  Soon
                </span>
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTopic(item.id)}
              className={`flex w-full items-center justify-between rounded-r-md border-l-2 px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-800"
                  : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              <span className="truncate">
                {idx + 1}. {item.title}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Mobile Sidebar Bar */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
          <span>{track.shortLabel} Topics</span>
        </button>

        <button
          type="button"
          onClick={onBackToHub}
          className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
        >
          All Subjects
        </button>
      </div>

      {/* Mobile Collapsible Topic Drawer */}
      {mobileMenuOpen && (
        <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4 lg:hidden">
          {renderSidebarLinks()}
        </div>
      )}

      {/* GFG 3-Column Tutorial Layout */}
      <div className="flex items-start gap-8">
        {/* LEFT SIDEBAR (Desktop) */}
        <aside className="sticky top-20 hidden w-60 shrink-0 border-r border-slate-200 pr-5 lg:block">
          {renderSidebarLinks()}
        </aside>

        {/* CENTER CONTENT COLUMN */}
        <main className="min-w-0 flex-1">
          {!topic ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {track.title}
              </p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Chapters Coming Soon
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                The syllabus for {track.title} is mapped in the sidebar. We are
                adding these chapters step by step.
              </p>
              <button
                type="button"
                onClick={onBackToHub}
                className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Study Hub</span>
              </button>
            </div>
          ) : (
            <>
              {/* Breadcrumb */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={onBackToHub}
                  className="hover:text-emerald-700 cursor-pointer"
                >
                  Study Hub
                </button>
                <ChevronRight className="h-3.5 w-3.5" />
                <span>{track.shortLabel}</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-medium text-slate-800">
                  {topic.title}
                </span>
              </div>

              {/* Article Title */}
              <header className="mt-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {topic.title}
                </h1>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  Exam Weightage:{" "}
                  <span className="text-slate-700">{topic.examWeight}</span>
                </p>
              </header>

              {/* Read / Practice Tabs */}
              <div className="mt-5 flex items-center gap-6 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setMode("read")}
                  className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    mode === "read"
                      ? "border-emerald-600 text-emerald-700"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Read</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("practice")}
                  className={`inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    mode === "practice"
                      ? "border-emerald-600 text-emerald-700"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Target className="h-4 w-4" />
                  <span>Practice</span>
                </button>
              </div>

              {/* READ MODE */}
              {mode === "read" ? (
                <article className="mt-6 space-y-9 text-[15px] leading-7 text-slate-700">
                  {/* Plain-English Intro */}
                  <p>{topic.summary}</p>

                  {/* Section 1: Core Formulas */}
                  <section id="formulas" className="scroll-mt-24">
                    <h2 className="border-b border-slate-200 pb-2 text-xl font-bold text-slate-900">
                      Core Formulas
                    </h2>
                    <div className="mt-5 space-y-7">
                      {topic.formulas.map((item, idx) => (
                        <div key={item.label}>
                          <h3 className="text-[15px] font-bold text-slate-900">
                            {idx + 1}. {item.label}
                          </h3>

                          <FormulaDisplay item={item} />

                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {item.note}
                          </p>

                          {item.quickExample && (
                            <p className="mt-1.5 text-sm leading-6 text-slate-800">
                              <span className="font-semibold text-emerald-700">
                                Quick Example:{" "}
                              </span>
                              {item.quickExample}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Section 2: Reference Speed Table */}
                  {topic.cheatTable && (
                    <section id="speed-table" className="scroll-mt-24">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                        <h2 className="text-xl font-bold text-slate-900">
                          {topic.cheatTable.title}
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizTableMode((prev) => !prev);
                            setRevealedCells({});
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            quizTableMode
                              ? "border-emerald-700 bg-emerald-700 text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
                          }`}
                        >
                          {quizTableMode ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {quizTableMode ? "Recall Mode: ON" : "Quiz Yourself"}
                          </span>
                        </button>
                      </div>

                      {quizTableMode && (
                        <p className="mt-2 text-xs text-emerald-700">
                          Tap any blurred value to check your memory.
                        </p>
                      )}

                      <div className="mt-4 overflow-x-auto rounded-md border border-slate-200">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-100/80">
                              {topic.cheatTable.headers.map((h, i) => (
                                <th
                                  key={i}
                                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {topic.cheatTable.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="odd:bg-white even:bg-slate-50/60"
                              >
                                {row.map((cell, cIdx) => {
                                  const key = `${rIdx}-${cIdx}`;
                                  const hideable =
                                    quizTableMode &&
                                    isAnswerColumn(cIdx, row.length);
                                  const isBlurred =
                                    hideable && !revealedCells[key];

                                  return (
                                    <td
                                      key={cIdx}
                                      className={`px-4 py-2.5 ${
                                        cIdx % 2 === 0
                                          ? "font-mono font-semibold text-slate-900"
                                          : "text-slate-700"
                                      }`}
                                    >
                                      {hideable ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setRevealedCells((prev) => ({
                                              ...prev,
                                              [key]: !prev[key],
                                            }))
                                          }
                                          className={`cursor-pointer rounded px-1.5 py-0.5 text-left transition ${
                                            isBlurred
                                              ? "bg-slate-200 text-transparent blur-[4px] select-none hover:bg-slate-300"
                                              : "bg-emerald-100 font-semibold text-emerald-900"
                                          }`}
                                        >
                                          {cell}
                                        </button>
                                      ) : (
                                        cell
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {/* Section 3: Exam Shortcuts */}
                  <section id="shortcuts" className="scroll-mt-24">
                    <h2 className="border-b border-slate-200 pb-2 text-xl font-bold text-slate-900">
                      Easy Shortcuts &amp; Tricks
                    </h2>
                    <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/55 px-5 py-4">
                      <ul className="list-disc space-y-2.5 pl-4 text-sm leading-6 text-slate-800">
                        {topic.shortcuts.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </section>

                  {/* Section 4: Solved Examples */}
                  <section id="examples" className="scroll-mt-24">
                    <h2 className="border-b border-slate-200 pb-2 text-xl font-bold text-slate-900">
                      Solved Examples
                    </h2>
                    <div className="mt-4 divide-y divide-slate-200">
                      {topic.examples.map((ex, idx) => {
                        const isOpen = Boolean(revealedExamples[idx]);
                        return (
                          <div key={idx} className="py-4 first:pt-1">
                            <p className="font-medium text-slate-900">
                              <span className="mr-1.5 font-bold text-emerald-700">
                                Q{idx + 1}.
                              </span>
                              {ex.problem}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                setRevealedExamples((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 cursor-pointer"
                            >
                              {isOpen ? (
                                <ChevronDown className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {isOpen ? "Hide Solution" : "Show Solution"}
                              </span>
                            </button>

                            {isOpen && (
                              <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800">
                                {Array.isArray(ex.steps) ? (
                                  <ol className="space-y-1.5">
                                    {ex.steps.map((step, sIdx) => (
                                      <li key={sIdx}>
                                        <span className="font-semibold text-emerald-700">
                                          Step {sIdx + 1}:{" "}
                                        </span>
                                        {step}
                                      </li>
                                    ))}
                                  </ol>
                                ) : (
                                  <>
                                    <span className="font-bold text-emerald-700">
                                      Solution:{" "}
                                    </span>
                                    {ex.solution}
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Practice CTA Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50/70 px-5 py-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Ready to try {topic.title} questions?
                      </p>
                      <p className="text-xs text-slate-600">
                        Practice unlimited randomized exam questions with instant step-by-step solutions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMode("practice")}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      <span>Start Practice</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Prev / Next Chapter Footer */}
                  <div className="flex items-center justify-between border-t border-slate-200 pt-5">
                    {prevTopic ? (
                      <button
                        type="button"
                        onClick={() => onSelectTopic(prevTopic.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{prevTopic.title}</span>
                      </button>
                    ) : (
                      <div />
                    )}

                    {nextTopic && (
                      <button
                        type="button"
                        onClick={() => onSelectTopic(nextTopic.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-700 cursor-pointer"
                      >
                        <span>Next: {nextTopic.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              ) : (
                /* PRACTICE MODE */
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600">
                    <div className="flex flex-wrap items-center gap-4">
                      <span>
                        Attempted:{" "}
                        <strong className="text-slate-900">
                          {stats.attempted}
                        </strong>
                      </span>
                      <span>
                        Accuracy:{" "}
                        <strong className="text-slate-900">
                          {stats.attempted > 0 ? `${accuracy}%` : "—"}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5 text-amber-500" />
                        Streak:{" "}
                        <strong className="text-slate-900">
                          {stats.streak}
                        </strong>
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {seconds}s
                    </span>
                  </div>

                  {question && (
                    <div className="mt-6">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                          {question.difficulty}
                        </span>
                        <span className="text-slate-500">
                          {question.pattern}
                        </span>
                      </div>

                      <p className="mt-3 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                        {question.question}
                      </p>

                      <div className="mt-5 space-y-2.5">
                        {question.options.map((opt, idx) => {
                          const answered = selectedOption !== null;
                          let style =
                            "border-slate-200 bg-white text-slate-800 hover:border-emerald-600 hover:bg-emerald-50/40";
                          if (answered) {
                            if (opt === question.answer) {
                              style =
                                "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold";
                            } else if (opt === selectedOption) {
                              style =
                                "border-rose-500 bg-rose-50 text-rose-900";
                            } else {
                              style =
                                "border-slate-200 bg-slate-50/50 text-slate-400";
                            }
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={answered}
                              onClick={() => handleChooseOption(opt)}
                              className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/30 text-xs font-bold">
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {selectedOption !== null && (
                        <div
                          className={`mt-5 rounded-lg border p-4 text-sm ${
                            selectedOption === question.answer
                              ? "border-emerald-200 bg-emerald-50/70 text-slate-800"
                              : "border-rose-200 bg-rose-50/70 text-slate-800"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {selectedOption === question.answer ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                            ) : (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                            )}
                            <div>
                              <p className="font-bold text-slate-900">
                                {selectedOption === question.answer
                                  ? `Correct! (${seconds}s)`
                                  : `Incorrect — Saved to Mistake Vault (Answer: ${question.answer})`}
                              </p>
                              <p className="mt-1 leading-6 text-slate-700">
                                {question.explanation}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                        <button
                          type="button"
                          onClick={() => setMode("read")}
                          className="text-xs font-semibold text-slate-600 hover:text-emerald-700 cursor-pointer"
                        >
                          ← Back to Formulas
                        </button>

                        <button
                          type="button"
                          onClick={loadNextQuestion}
                          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>
                            {selectedOption !== null
                              ? "Next Question"
                              : "Skip Question"}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* RIGHT SIDEBAR — "On This Page" TOC */}
        {topic && mode === "read" && (
          <aside className="sticky top-20 hidden w-48 shrink-0 border-l border-slate-200 pl-5 xl:block">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <List className="h-3.5 w-3.5" />
              <span>On This Page</span>
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>
                <a href="#formulas" className="hover:text-emerald-700">
                  Core Formulas
                </a>
              </li>
              {topic.cheatTable && (
                <li>
                  <a href="#speed-table" className="hover:text-emerald-700">
                    Speed Reference Table
                  </a>
                </li>
              )}
              <li>
                <a href="#shortcuts" className="hover:text-emerald-700">
                  Easy Shortcuts
                </a>
              </li>
              <li>
                <a href="#examples" className="hover:text-emerald-700">
                  Solved Examples
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setMode("practice")}
              className="mt-5 w-full rounded-md bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Practice Quiz →
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
