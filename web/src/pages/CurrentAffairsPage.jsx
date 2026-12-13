import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Image as ImageIcon,
  Search,
  X,
  XCircle,
} from "lucide-react";
import MermaidChart from "../MermaidChart";
import MainLayout from "../components/layout/MainLayout";
import {
  downloadMonthlyCurrentAffairsPdf,
  formatMonthLabel,
} from "../utils/generateMonthlyPdf";

const EXAM_OPTIONS = ["All", "Banking/RBI", "UPSC", "SSC", "State PSC"];

const CATEGORY_OPTIONS = [
  "All",
  "National & International News",
  "Polity, Governance & Schemes",
  "Science, Tech & Defence",
  "Environment & Social Issues",
  "Sports, Awards & People",
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function formatBroadsheetDate(dateStr) {
  if (!dateStr || dateStr === "All") return "CONTINUOUS NON-REPEATED EDITION";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt
    .toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
    .toUpperCase();
}

function GazetteCrest() {
  return (
    <svg
      className="h-10 w-14 shrink-0 sm:h-14 sm:w-20"
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M60 10V18M45 14L49 21M75 14L71 21M34 24L41 28M86 24L79 28"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M44 33C44 24.1634 51.1634 17 60 17C68.8366 17 76 24.1634 76 33"
        stroke="#18181b"
        strokeWidth="1.8"
      />
      <path
        d="M42 33H78V51C78 62.5 60 71 60 71C60 71 42 62.5 42 51V33Z"
        stroke="#18181b"
        strokeWidth="2"
        fill="rgba(24,24,27,0.03)"
      />
      <path
        d="M48 44C52 42.5 56.5 43.2 60 45.5C63.5 43.2 68 42.5 72 44V55C68 53.5 63.5 54.2 60 56.5C56.5 54.2 52 53.5 48 55V44Z"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="60" y1="45.5" x2="60" y2="56.5" stroke="#18181b" strokeWidth="1.4" />
      <rect x="24" y="34" width="10" height="32" rx="1" stroke="#18181b" strokeWidth="1.6" />
      <line x1="21" y1="34" x2="37" y2="34" stroke="#18181b" strokeWidth="2" />
      <line x1="21" y1="66" x2="37" y2="66" stroke="#18181b" strokeWidth="2" />
      <line x1="27.5" y1="37" x2="27.5" y2="63" stroke="#18181b" strokeWidth="1.1" />
      <line x1="30.5" y1="37" x2="30.5" y2="63" stroke="#18181b" strokeWidth="1.1" />
      <rect x="86" y="34" width="10" height="32" rx="1" stroke="#18181b" strokeWidth="1.6" />
      <line x1="83" y1="34" x2="99" y2="34" stroke="#18181b" strokeWidth="2" />
      <line x1="83" y1="66" x2="99" y2="66" stroke="#18181b" strokeWidth="2" />
      <line x1="89.5" y1="37" x2="89.5" y2="63" stroke="#18181b" strokeWidth="1.1" />
      <line x1="92.5" y1="37" x2="92.5" y2="63" stroke="#18181b" strokeWidth="1.1" />
      <path
        d="M16 74H104M26 79H94"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InlineBriefQuiz({ mcqs = [], briefTitle, onRecordMistake }) {
  const [open, setOpen] = useState(false);
  const [pickedMap, setPickedMap] = useState({});

  if (!Array.isArray(mcqs) || mcqs.length === 0) return null;

  const handleChoose = (qIdx, opt, answer) => {
    if (pickedMap[qIdx] !== undefined) return;
    setPickedMap((prev) => ({ ...prev, [qIdx]: opt }));
    if (opt !== answer && onRecordMistake) {
      onRecordMistake(briefTitle);
    }
  };

  return (
    <div className="mt-4 border-t border-stone-300/80 pt-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-900 hover:underline cursor-pointer"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        <span>
          {open
            ? "Hide Quick Drill MCQ"
            : `Test Yourself (${mcqs.length} Quick ${
                mcqs.length === 1 ? "MCQ" : "MCQs"
              })`}
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {mcqs.map((mcq, qIdx) => {
            const picked = pickedMap[qIdx];
            const answered = picked !== undefined;
            return (
              <div
                key={qIdx}
                className="border border-stone-300 bg-[#f4efe3] p-3.5"
              >
                <p className="font-editorial text-sm font-semibold text-zinc-900">
                  Q{qIdx + 1}. {mcq.question}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(mcq.options || []).map((opt) => {
                    let cls =
                      "border-stone-400/70 bg-[#fcfaf4] text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec]";
                    if (answered) {
                      if (opt === mcq.answer) {
                        cls =
                          "border-emerald-700 bg-emerald-100 text-emerald-950 font-semibold";
                      } else if (opt === picked) {
                        cls = "border-rose-700 bg-rose-100 text-rose-950";
                      } else {
                        cls = "border-stone-300 bg-[#f7f4ec] text-zinc-500";
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleChoose(qIdx, opt, mcq.answer)}
                        className={`border px-3 py-2 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="mt-2.5 flex items-start gap-2 border-t border-stone-300/80 pt-2 text-xs text-zinc-800">
                    {picked === mcq.answer ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                    )}
                    <span>
                      <strong>
                        {picked === mcq.answer
                          ? "Correct!"
                          : `Saved to Mistake Vault · Answer: ${mcq.answer}`}
                      </strong>
                      {mcq.explanation ? ` — ${mcq.explanation}` : ""}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CurrentAffairsPage({
  items = [],
  filteredItems = [],
  availableDates = [],
  selectedDate = "All",
  setSelectedDate,
  loadingCa = false,
  selectedExam = "All",
  setSelectedExam,
  selectedCategory = "All",
  setSelectedCategory,
  onRecordMistake,
}) {
  const [blurMode, setBlurMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [selectedMonth, setSelectedMonth] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const availableMonths = useMemo(
    () =>
      Array.from(
        new Set(
          availableDates
            .filter((d) => /^\d{4}-\d{2}/.test(d))
            .map((d) => d.slice(0, 7))
        )
      ),
    [availableDates]
  );

  useEffect(() => {
    if (
      selectedDate &&
      selectedDate !== "All" &&
      /^\d{4}-\d{2}/.test(selectedDate)
    ) {
      setSelectedMonth(selectedDate.slice(0, 7));
    } else if (availableMonths.length > 0 && !selectedMonth) {
      setSelectedMonth(availableMonths[0]);
    }
  }, [selectedDate, availableMonths, selectedMonth]);

  const activeMonth =
    selectedMonth ||
    (selectedDate &&
    selectedDate !== "All" &&
    /^\d{4}-\d{2}/.test(selectedDate)
      ? selectedDate.slice(0, 7)
      : availableMonths[0] || "2026-12");

  const visibleBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredItems;
    return filteredItems.filter(
      (item) =>
        (item.title || "").toLowerCase().includes(q) ||
        (item.core_fact || "").toLowerCase().includes(q) ||
        (item.source || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q)
    );
  }, [filteredItems, searchQuery]);

  const handleDownloadMonthlyPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadMonthlyCurrentAffairsPdf({
        monthKey: activeMonth,
        selectedExam,
        fallbackDate:
          selectedDate && selectedDate !== "All"
            ? selectedDate
            : availableDates[0] || "",
        fallbackItems: items,
      });
    } catch (err) {
      console.error("Monthly PDF export failed:", err);
      alert(err.message || "Could not generate the monthly PDF right now.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const toggleReveal = (key) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderCoreFact = (text, keyFigures = [], itemKey) => {
    if (!text) return null;
    if (!blurMode || !keyFigures || keyFigures.length === 0) {
      return text;
    }

    const sortedFigures = [...keyFigures]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);

    if (sortedFigures.length === 0) return text;

    const pattern = new RegExp(
      `(${sortedFigures.map(escapeRegExp).join("|")})`,
      "gi"
    );
    const parts = text.split(pattern);

    return parts.map((part, idx) => {
      const isFigure = sortedFigures.some(
        (fig) => fig.toLowerCase() === part.toLowerCase()
      );
      if (!isFigure) return <span key={idx}>{part}</span>;

      const revealKey = `${itemKey}-${idx}`;
      const isRevealed = Boolean(revealedKeys[revealKey]);

      return (
        <span
          key={idx}
          onClick={() => toggleReveal(revealKey)}
          title={isRevealed ? "Click to blur" : "Click to reveal figure"}
          className={`inline-block cursor-pointer select-none rounded px-1.5 py-0.5 transition-all ${
            isRevealed
              ? "bg-emerald-200/70 blur-none"
              : "bg-zinc-900/15 blur-[5px] hover:bg-zinc-900/25"
          }`}
        >
          {part}
        </span>
      );
    });
  };

  return (
    <MainLayout bgClass="gazette-paper">
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Classic Broadsheet Newspaper Masthead */}
        <header className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900/25 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 sm:text-xs">
            <span>OFFICIAL RSS GAZETTE</span>
            <span className="hidden sm:inline">
              BANKING / RBI • UPSC • SSC • STATE PSC
            </span>
            <span>ALL-INDIA EDITION</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-4 text-center sm:gap-5 sm:py-5">
            <span className="font-gazette text-3xl font-bold tracking-[0.06em] text-zinc-900 sm:text-5xl lg:text-6xl">
              THE
            </span>
            <GazetteCrest />
            <span className="font-gazette text-3xl font-bold tracking-[0.05em] text-zinc-900 sm:text-5xl lg:text-6xl">
              EXAM PULSE
            </span>
          </div>

          {/* Double-Rule Newspaper Dateline & Controls */}
          <div className="border-y-2 border-zinc-900 py-0.5">
            <div className="flex flex-col justify-between gap-3 border-y border-zinc-900/35 px-1 py-2.5 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.08em] text-zinc-900">
                <span>{formatBroadsheetDate(selectedDate)}</span>
                <span className="opacity-40">|</span>
                <span className="font-semibold text-zinc-600">
                  {visibleBriefs.length}{" "}
                  {visibleBriefs.length === 1 ? "BRIEF" : "BRIEFS"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Date Picker */}
                <label className="inline-flex items-center gap-1.5 border border-zinc-900 bg-[#fcfaf4] px-2.5 py-1.5 text-xs font-semibold text-zinc-900">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <select
                    aria-label="Filter by edition date"
                    value={selectedDate || "All"}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent font-semibold text-zinc-900 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Dates (Non-Repeated)</option>
                    {availableDates.map((date) => (
                      <option key={date} value={date}>
                        {date}
                      </option>
                    ))}
                  </select>
                </label>

                {/* Recall Blur Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    setBlurMode((prev) => !prev);
                    setRevealedKeys({});
                  }}
                  className={`inline-flex items-center gap-1.5 border border-zinc-900 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    blurMode
                      ? "bg-zinc-900 text-[#f7f4ec]"
                      : "bg-[#fcfaf4] text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec]"
                  }`}
                >
                  {blurMode ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>{blurMode ? "Recall Blur: ON" : "Recall Blur: OFF"}</span>
                </button>

                {/* Monthly PDF Selector + Download */}
                {availableMonths.length > 1 && (
                  <select
                    aria-label="Select month for PDF"
                    value={activeMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="border border-zinc-900 bg-[#fcfaf4] px-2.5 py-1.5 text-xs font-semibold text-zinc-900 cursor-pointer"
                  >
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthLabel(m)}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleDownloadMonthlyPdf}
                  disabled={downloadingPdf || loadingCa}
                  className="inline-flex items-center gap-1.5 border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-[#f7f4ec] hover:bg-zinc-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {downloadingPdf
                      ? "Preparing PDF..."
                      : `${formatMonthLabel(activeMonth)} PDF`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Newspaper Section Tabs & Search */}
        <section className="mb-6 space-y-3 border-b border-zinc-900/20 pb-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Exam Stream Tabs */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              {EXAM_OPTIONS.map((exam) => {
                const active = selectedExam === exam;
                return (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => setSelectedExam(exam)}
                    className={`shrink-0 border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "border-zinc-900 bg-zinc-900 text-[#f7f4ec]"
                        : "border-zinc-900/30 bg-[#fcfaf4] text-zinc-800 hover:border-zinc-900"
                    }`}
                  >
                    {exam}
                  </button>
                );
              })}
            </div>

            {/* Gazette Search */}
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines, RBI, SEBI, PIB..."
                className="w-full border border-zinc-900/35 bg-[#fcfaf4] py-1.5 pl-8 pr-8 text-xs font-medium text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Section Ribbon */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_OPTIONS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 border-b-2 px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-zinc-900 font-bold text-zinc-900"
                      : "border-transparent text-zinc-600 hover:border-zinc-400 hover:text-zinc-900"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Broadsheet Article Grid */}
        {loadingCa ? (
          <div className="border border-zinc-900/30 bg-[#fcfaf4] p-10 text-center">
            <h2 className="font-gazette text-2xl font-bold text-zinc-900">
              Setting the Broadsheet Press...
            </h2>
            <p className="mt-2 font-editorial text-sm text-zinc-600">
              Loading latest non-repeated briefs from the ExamPulse archive.
            </p>
          </div>
        ) : visibleBriefs.length === 0 ? (
          <div className="border border-zinc-900/30 bg-[#fcfaf4] p-10 text-center">
            <h2 className="font-gazette text-2xl font-bold text-zinc-900">
              No Briefs Found for This Edition Filter
            </h2>
            <p className="mt-2 font-editorial text-sm text-zinc-600">
              Switch the date dropdown back to &ldquo;All Dates (Non-Repeated)&rdquo;
              or clear your exam/category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDate("All");
                setSelectedExam("All");
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 border border-zinc-900 bg-zinc-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#f7f4ec] hover:bg-zinc-800 cursor-pointer"
            >
              Reset Gazette Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {visibleBriefs.map((item, idx) => {
              const isLead = idx === 0 && visibleBriefs.length > 1;
              const itemKey = `${item.edition_date || ""}-${item.title}-${idx}`;

              return (
                <article
                  key={itemKey}
                  className={`flex flex-col justify-between border border-zinc-900/25 bg-[#fcfaf4] p-5 shadow-[3px_3px_0_rgba(24,24,27,0.08)] sm:p-6 ${
                    isLead ? "lg:col-span-2 lg:p-8" : ""
                  }`}
                >
                  <div>
                    {/* Story Kicker & Byline */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900/20 pb-2 text-[11px] uppercase tracking-wider">
                      <span className="font-bold text-zinc-900">
                        {isLead ? `LEAD BRIEF · ${item.category}` : item.category}
                      </span>
                      <span className="font-medium text-zinc-600">
                        {item.source}
                        {(item.published_date || item.edition_date) &&
                          ` • ${item.published_date || item.edition_date}`}
                      </span>
                    </div>

                    {/* Headline */}
                    <h2
                      className={`font-gazette mt-3 font-bold leading-snug text-zinc-950 ${
                        isLead
                          ? "text-2xl sm:text-3xl lg:text-4xl"
                          : "text-xl sm:text-2xl"
                      }`}
                    >
                      {item.title}
                    </h2>

                    {/* Exam Tags */}
                    {item.exam_tags && item.exam_tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.exam_tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-zinc-900/30 bg-[#f2ecde] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Body Layout (2-Column Editorial Split for Lead Story with Image) */}
                    <div
                      className={`mt-4 gap-6 ${
                        isLead && item.image
                          ? "grid grid-cols-1 lg:grid-cols-12"
                          : "space-y-4"
                      }`}
                    >
                      {item.image && (
                        <figure className={isLead ? "lg:col-span-5" : ""}>
                          <img
                            src={item.image}
                            alt={item.image_caption || item.title}
                            loading="lazy"
                            className="max-h-72 w-full border border-zinc-900/20 object-cover grayscale-[15%]"
                          />
                          {item.image_caption && (
                            <figcaption className="mt-1.5 flex items-center gap-1.5 text-[11px] italic text-zinc-600">
                              <ImageIcon className="h-3 w-3 shrink-0" />
                              <span>{item.image_caption}</span>
                            </figcaption>
                          )}
                        </figure>
                      )}

                      <div
                        className={`space-y-3.5 ${
                          isLead && item.image ? "lg:col-span-7" : ""
                        }`}
                      >
                        <p className="font-editorial text-[15px] leading-relaxed text-zinc-900 sm:text-base">
                          <strong className="font-sans text-xs uppercase tracking-wider text-zinc-950">
                            Core Fact:{" "}
                          </strong>
                          {renderCoreFact(
                            item.core_fact,
                            item.key_figures,
                            itemKey
                          )}
                        </p>

                        {item.why_it_matters && (
                          <p className="font-editorial border-l-2 border-zinc-900 pl-3.5 text-sm leading-relaxed text-zinc-800">
                            <strong className="font-sans text-xs uppercase tracking-wider text-zinc-950">
                              Exam Significance:{" "}
                            </strong>
                            {item.why_it_matters}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Cause-to-Impact Flowchart */}
                    {item.mermaid_flow && (
                      <div className="mt-4 border border-zinc-900/20 bg-white/70 p-3">
                        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                          Cause-to-Impact Flow
                        </p>
                        <MermaidChart chart={item.mermaid_flow} />
                      </div>
                    )}

                    {/* Static GK DNA Box */}
                    {item.static_gk_dna && item.static_gk_dna.length > 0 && (
                      <div className="mt-4 border border-zinc-900/20 bg-[#f4efe3] p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-900">
                          Static GK DNA
                        </p>
                        <ul className="font-editorial mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-800 sm:text-sm">
                          {item.static_gk_dna.map((point, pIdx) => (
                            <li key={pIdx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Inline 1-Click Brief MCQ Practice */}
                    <InlineBriefQuiz
                      mcqs={item.mcqs}
                      briefTitle={item.title}
                      onRecordMistake={onRecordMistake}
                    />
                  </div>

                  {/* Story Footer */}
                  {item.source_url && (
                    <div className="mt-5 flex justify-end border-t border-zinc-900/20 pt-3">
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-zinc-900 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec] transition-colors"
                      >
                        <span>Read Official Source</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
