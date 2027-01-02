import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  List,
  Menu,
  RefreshCw,
  Target,
  X,
  XCircle,
} from "lucide-react";
import { QUANT_GENERATORS } from "./quantGenerators";

// Lazy-load any .md or .quiz.json files placed inside src/data/study/
const MD_FILES = import.meta.glob("./**/*.md", {
  query: "?raw",
  import: "default",
});
const QUIZ_FILES = import.meta.glob("./**/*.quiz.json", {
  import: "default",
});

function findGlobLoader(globMap, relativePath) {
  if (!relativePath) return null;
  if (globMap[`./${relativePath}`]) return globMap[`./${relativePath}`];

  const fileName = relativePath.split("/").pop();
  if (globMap[`./${fileName}`]) return globMap[`./${fileName}`];

  const targetLower = `/${fileName}`.toLowerCase();
  const matchedKey = Object.keys(globMap).find((key) =>
    key.toLowerCase().endsWith(targetLower)
  );
  return matchedKey ? globMap[matchedKey] : null;
}

async function fetchMarkdownContent(mdPath) {
  const localLoader = findGlobLoader(MD_FILES, mdPath);
  if (localLoader) {
    return localLoader();
  }

  const fileName = mdPath.split("/").pop();
  const urls = Array.from(
    new Set([
      `/data/${mdPath}`,
      `/data/study/${mdPath}`,
      `/study/${mdPath}`,
      `/data/${fileName}`,
      `/data/study/${fileName}`,
      `/study/${fileName}`,
    ])
  );

  for (const url of urls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (
        res.ok &&
        text.trim() &&
        !text.trim().toLowerCase().startsWith("<!doctype")
      ) {
        return text;
      }
    } catch {
      // Try next fallback location
    }
  }

  throw new Error(
    `Could not find "${mdPath}" in public/data/ or src/data/study/.`
  );
}

async function fetchQuizContent(quizPath) {
  const localLoader = findGlobLoader(QUIZ_FILES, quizPath);
  if (localLoader) {
    const data = await localLoader();
    return Array.isArray(data) ? data : [];
  }

  const fileName = quizPath.split("/").pop();
  const urls = Array.from(
    new Set([
      `/data/${quizPath}`,
      `/data/study/${quizPath}`,
      `/study/${quizPath}`,
      `/data/${fileName}`,
      `/data/study/${fileName}`,
      `/study/${fileName}`,
    ])
  );

  for (const url of urls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (
        res.ok &&
        text.trim() &&
        !text.trim().toLowerCase().startsWith("<!doctype")
      ) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Try next fallback location
    }
  }

  return [];
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[*_`~]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getNodeText(children) {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(getNodeText).join("");
  }
  if (children?.props?.children) {
    return getNodeText(children.props.children);
  }
  return "";
}

function extractTocHeadings(markdown) {
  const headings = [];
  const regex = /^##\s+(.+)$/gm;
  let match = regex.exec(markdown);
  while (match !== null) {
    const label = match[1].replace(/[*_`]/g, "").trim();
    headings.push({ label, id: slugify(label) });
    match = regex.exec(markdown);
  }
  return headings;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MARKDOWN_COMPONENTS = {
  h2: ({ children }) => {
    const id = slugify(getNodeText(children));
    return (
      <h2
        id={id}
        className="mt-8 scroll-mt-24 border-b border-slate-200 pb-2 text-xl font-bold text-slate-900 first:mt-0"
      >
        {children}
      </h2>
    );
  },
  h3: ({ children }) => (
    <h3 className="mt-5 text-base font-bold text-slate-900">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mt-3 text-[15px] leading-7 text-slate-700">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7 text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-7 text-slate-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li>{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <div className="my-4 rounded-r-lg border-l-4 border-emerald-600 bg-emerald-50/60 px-4 py-3 text-sm leading-6 text-slate-800 [&>p]:mt-0">
      {children}
    </div>
  ),
  table: ({ children }) => (
    <div className="my-5 overflow-x-auto rounded-md border border-slate-200">
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="border-b border-slate-200 bg-slate-100/80">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-slate-200">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="odd:bg-white even:bg-slate-50/60">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 text-slate-800">{children}</td>
  ),
  code: ({ children }) => (
    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-900">
      {children}
    </code>
  ),
};

export default function TopicWorkspace({
  track,
  topic,
  onSelectTopic,
  onBackToHub,
  onRecordMistake,
}) {
  const [mode, setMode] = useState("read");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Markdown content state
  const [markdown, setMarkdown] = useState("");
  const [loadingMd, setLoadingMd] = useState(false);
  const [mdError, setMdError] = useState("");

  // Practice state (supports procedural JS generator OR static JSON quiz deck)
  const [quizPool, setQuizPool] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [stats, setStats] = useState({ attempted: 0, correct: 0, streak: 0 });
  const [seconds, setSeconds] = useState(0);

  const generatorFn = topic?.generatorId
    ? QUANT_GENERATORS[topic.generatorId]
    : null;
  const hasPractice = Boolean(generatorFn || topic?.quizPath);

  const tocHeadings = useMemo(() => extractTocHeadings(markdown), [markdown]);

  const { prevTopic, nextTopic } = useMemo(() => {
    const liveList = track.topics.filter((t) => Boolean(t.mdPath));
    const idx = topic ? liveList.findIndex((t) => t.id === topic.id) : -1;
    return {
      prevTopic: idx > 0 ? liveList[idx - 1] : null,
      nextTopic:
        idx >= 0 && idx < liveList.length - 1 ? liveList[idx + 1] : null,
    };
  }, [track, topic]);

  // Load Markdown chapter & Practice questions whenever selected topic changes
  useEffect(() => {
    let active = true;
    setMode("read");
    setMobileMenuOpen(false);
    setSelectedOption(null);
    setStats({ attempted: 0, correct: 0, streak: 0 });
    setSeconds(0);
    setQuizPool([]);
    setQuizIndex(0);
    setQuestion(null);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!topic?.mdPath) {
      setMarkdown("");
      setMdError("");
      return undefined;
    }

    async function loadChapter() {
      setLoadingMd(true);
      setMdError("");
      try {
        const text = await fetchMarkdownContent(topic.mdPath);
        if (active) setMarkdown(text);
      } catch (err) {
        if (active) setMdError(err.message || "Failed to load chapter notes.");
      } finally {
        if (active) setLoadingMd(false);
      }
    }

    async function loadPractice() {
      if (topic.generatorId && QUANT_GENERATORS[topic.generatorId]) {
        if (active) setQuestion(QUANT_GENERATORS[topic.generatorId]());
        return;
      }
      if (!topic.quizPath) return;

      setLoadingQuiz(true);
      try {
        const data = await fetchQuizContent(topic.quizPath);
        if (active && data.length > 0) {
          const shuffled = shuffle(data).map((q) => ({
            ...q,
            options: shuffle(q.options),
          }));
          setQuizPool(shuffled);
          setQuizIndex(0);
          setQuestion(shuffled[0]);
        }
      } catch {
        // Optional quiz deck
      } finally {
        if (active) setLoadingQuiz(false);
      }
    }

    loadChapter();
    loadPractice();

    return () => {
      active = false;
    };
  }, [topic]);

  // Stopwatch while answering in Practice mode
  useEffect(() => {
    if (!topic || mode !== "practice" || !question || selectedOption !== null) {
      return undefined;
    }
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [topic, mode, question, selectedOption]);

  const loadNextQuestion = () => {
    setSelectedOption(null);
    setSeconds(0);

    if (generatorFn) {
      setQuestion(generatorFn());
      return;
    }

    if (quizPool.length > 0) {
      const nextIdx = (quizIndex + 1) % quizPool.length;
      if (nextIdx === 0) {
        const reshuffled = shuffle(quizPool).map((q) => ({
          ...q,
          options: shuffle(q.options),
        }));
        setQuizPool(reshuffled);
        setQuizIndex(0);
        setQuestion(reshuffled[0]);
      } else {
        setQuizIndex(nextIdx);
        setQuestion(quizPool[nextIdx]);
      }
    }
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
      onRecordMistake(`${topic.title} · ${question.pattern || "Practice"}`);
    }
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
          const isLive = Boolean(item.mdPath);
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

      {mobileMenuOpen && (
        <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4 lg:hidden">
          {renderSidebarLinks()}
        </div>
      )}

      {/* GFG 3-Column Tutorial Layout */}
      <div className="flex items-start gap-8">
        {/* LEFT SIDEBAR */}
        <aside className="sticky top-20 hidden w-60 shrink-0 border-r border-slate-200 pr-5 lg:block">
          {renderSidebarLinks()}
        </aside>

        {/* CENTER CONTENT */}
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
                Add a Markdown file in <code>public/data/</code> to publish the
                first chapter for {track.title}.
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

              {/* Title */}
              <header className="mt-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  {topic.title}
                </h1>
                {topic.examWeight && (
                  <p className="mt-1.5 text-xs font-medium text-slate-500">
                    Exam Weightage:{" "}
                    <span className="text-slate-700">{topic.examWeight}</span>
                  </p>
                )}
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
                {hasPractice && (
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
                    <span>
                      Practice{" "}
                      {quizPool.length > 0 ? `(${quizPool.length} Qs)` : ""}
                    </span>
                  </button>
                )}
              </div>

              {/* READ MODE — Markdown + KaTeX */}
              {mode === "read" ? (
                <div className="mt-6">
                  {loadingMd ? (
                    <p className="py-10 text-sm text-slate-500">
                      Loading chapter notes...
                    </p>
                  ) : mdError ? (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                      {mdError}
                    </div>
                  ) : (
                    <article className="[&_.katex-display]:my-4 [&_.katex-display]:overflow-x-auto [&_.katex-display]:rounded-r-md [&_.katex-display]:border-l-4 [&_.katex-display]:border-emerald-600 [&_.katex-display]:bg-slate-50 [&_.katex-display]:px-4 [&_.katex-display]:py-3">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={MARKDOWN_COMPONENTS}
                      >
                        {markdown}
                      </ReactMarkdown>
                    </article>
                  )}

                  {/* Practice CTA Banner */}
                  {hasPractice && !loadingMd && !mdError && (
                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50/70 px-5 py-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Ready to test {topic.title}?
                        </p>
                        <p className="text-xs text-slate-600">
                          {generatorFn
                            ? "Practice unlimited randomized exam questions with instant solutions."
                            : `Test your recall with ${quizPool.length} exam-pattern MCQs.`}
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
                  )}

                  {/* Prev / Next Chapter Footer */}
                  <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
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
                </div>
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

                  {loadingQuiz ? (
                    <p className="py-10 text-sm text-slate-500">
                      Loading practice questions...
                    </p>
                  ) : question ? (
                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          {question.difficulty && (
                            <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                              {question.difficulty}
                            </span>
                          )}
                          {question.pattern && (
                            <span className="text-slate-500">
                              {question.pattern}
                            </span>
                          )}
                        </div>
                        {quizPool.length > 0 && (
                          <span className="font-mono text-slate-500">
                            Q {quizIndex + 1} / {quizPool.length}
                          </span>
                        )}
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
                          ← Back to Notes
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
                  ) : null}
                </div>
              )}
            </>
          )}
        </main>

        {/* RIGHT SIDEBAR — Auto-generated from Markdown ## headings */}
        {topic && mode === "read" && tocHeadings.length > 0 && (
          <aside className="sticky top-20 hidden w-48 shrink-0 border-l border-slate-200 pl-5 xl:block">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <List className="h-3.5 w-3.5" />
              <span>On This Page</span>
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              {tocHeadings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="hover:text-emerald-700">
                    {h.label}
                  </a>
                </li>
              ))}
            </ul>

            {hasPractice && (
              <button
                type="button"
                onClick={() => setMode("practice")}
                className="mt-5 w-full rounded-md bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Practice Quiz →
              </button>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
