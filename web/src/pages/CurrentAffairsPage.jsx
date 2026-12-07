import { useEffect, useState } from "react";
import {
  Calendar,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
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
  if (!dateStr) return "DAILY EDITION";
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
      width="74"
      height="54"
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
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

export default function CurrentAffairsPage({
  items = [],
  filteredItems = [],
  availableDates = [],
  selectedDate = "",
  setSelectedDate,
  loadingCa = false,
  selectedExam = "All",
  setSelectedExam,
  selectedCategory = "All",
  setSelectedCategory,
}) {
  const [blurMode, setBlurMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [selectedMonth, setSelectedMonth] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const availableMonths = Array.from(
    new Set(
      availableDates
        .filter((d) => /^\d{4}-\d{2}/.test(d))
        .map((d) => d.slice(0, 7))
    )
  );

  useEffect(() => {
    if (selectedDate && /^\d{4}-\d{2}/.test(selectedDate)) {
      setSelectedMonth(selectedDate.slice(0, 7));
    } else if (availableMonths.length > 0 && !selectedMonth) {
      setSelectedMonth(availableMonths[0]);
    }
  }, [selectedDate]);

  const activeMonth =
    selectedMonth ||
    (selectedDate ? selectedDate.slice(0, 7) : availableMonths[0] || "2026-12");

  const handleDownloadMonthlyPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadMonthlyCurrentAffairsPdf({
        monthKey: activeMonth,
        selectedExam,
        fallbackDate: selectedDate,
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

  const renderCoreFact = (text, keyFigures = [], itemIndex) => {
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

      const revealKey = `${itemIndex}-${idx}`;
      const isRevealed = Boolean(revealedKeys[revealKey]);

      return (
        <span
          key={idx}
          onClick={() => toggleReveal(revealKey)}
          title={isRevealed ? "Click to blur" : "Click to reveal figure"}
          style={{
            cursor: "pointer",
            padding: "0.05rem 0.35rem",
            borderRadius: "4px",
            background: isRevealed
              ? "rgba(16, 185, 129, 0.15)"
              : "rgba(148, 163, 184, 0.25)",
            filter: isRevealed ? "none" : "blur(5px)",
            transition: "filter 0.2s ease",
            userSelect: "none",
          }}
        >
          {part}
        </span>
      );
    });
  };

  return (
    <MainLayout>
      <div className="tb-page tb-container">
        {/* Newspaper Broadsheet Masthead */}
        <header style={{ marginBottom: "1.5rem", paddingTop: "0.25rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.4rem",
              fontSize: "0.72rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#52525b",
              paddingBottom: "0.45rem",
              borderBottom: "1px solid rgba(24, 24, 27, 0.25)",
            }}
          >
            <span>OFFICIAL RSS GAZETTE</span>
            <span>BANKING / RBI • UPSC • SSC • STATE PSC</span>
            <span>ALL-INDIA EDITION</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "clamp(0.6rem, 2vw, 1.35rem)",
              padding: "1rem 0.25rem 0.85rem",
              textAlign: "center",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontFamily:
                  "'Playfair Display', 'Didot', 'Bodoni MT', 'Times New Roman', Georgia, serif",
                fontSize: "clamp(2.2rem, 5.5vw, 4.1rem)",
                fontWeight: 500,
                letterSpacing: "0.06em",
                lineHeight: 0.95,
                color: "#18181b",
                transform: "scaleY(1.12)",
              }}
            >
              THE
            </span>

            <GazetteCrest />

            <span
              style={{
                fontFamily:
                  "'Playfair Display', 'Didot', 'Bodoni MT', 'Times New Roman', Georgia, serif",
                fontSize: "clamp(2.2rem, 5.5vw, 4.1rem)",
                fontWeight: 500,
                letterSpacing: "0.05em",
                lineHeight: 0.95,
                color: "#18181b",
                transform: "scaleY(1.12)",
              }}
            >
              EXAM PULSE
            </span>
          </div>

          {/* Broadsheet Double-Rule Dateline & Interactive Controls */}
          <div
            style={{
              borderTop: "2px solid #18181b",
              borderBottom: "2px solid #18181b",
              padding: "2px 0",
            }}
          >
            <div
              style={{
                borderTop: "1px solid rgba(24, 24, 27, 0.35)",
                borderBottom: "1px solid rgba(24, 24, 27, 0.35)",
                padding: "0.55rem 0.25rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: "#18181b",
                }}
              >
                <span>{formatBroadsheetDate(selectedDate)}</span>
                <span style={{ opacity: 0.45 }}>|</span>
                <span style={{ fontWeight: 500, color: "#3f3f46" }}>
                  {filteredItems.length}{" "}
                  {filteredItems.length === 1 ? "BRIEF" : "BRIEFS"}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "0.55rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                {availableDates.length > 0 && (
                  <label className="tb-btn tb-btn-outline" style={{ gap: "0.4rem" }}>
                    <Calendar size={15} />
                    <select
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      style={{
                        border: "none",
                        background: "transparent",
                        font: "inherit",
                        color: "inherit",
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      {availableDates.map((date) => (
                        <option key={date} value={date}>
                          {date}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <button
                  type="button"
                  className={`tb-btn ${blurMode ? "tb-btn-solid" : "tb-btn-outline"}`}
                  onClick={() => {
                    setBlurMode((prev) => !prev);
                    setRevealedKeys({});
                  }}
                >
                  {blurMode ? <EyeOff size={15} /> : <Eye size={15} />}
                  <span>{blurMode ? "Recall Blur: ON" : "Recall Blur: OFF"}</span>
                </button>

                {/* Monthly PDF Download Group */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  {availableMonths.length > 1 && (
                    <select
                      aria-label="Select month for PDF"
                      value={activeMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="tb-btn tb-btn-outline"
                      style={{ cursor: "pointer" }}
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
                    className="tb-btn tb-btn-solid"
                    onClick={handleDownloadMonthlyPdf}
                    disabled={downloadingPdf || loadingCa}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      opacity: downloadingPdf ? 0.7 : 1,
                    }}
                  >
                    <Download size={15} />
                    <span>
                      {downloadingPdf
                        ? "Preparing PDF..."
                        : `Download ${formatMonthLabel(activeMonth)} PDF`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Filter Bar */}
        <div
          className="tb-filter-bar"
          style={{ marginBottom: "1.5rem", display: "grid", gap: "0.75rem" }}
        >
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {EXAM_OPTIONS.map((exam) => (
              <button
                key={exam}
                type="button"
                className={`tb-btn ${selectedExam === exam ? "tb-btn-solid" : "tb-btn-outline"}`}
                onClick={() => setSelectedExam(exam)}
              >
                {exam}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`tb-btn ${selectedCategory === cat ? "tb-btn-solid" : "tb-btn-outline"}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        {loadingCa ? (
          <div className="tb-card tb-empty-box">
            <h3>Loading Edition...</h3>
            <p>Fetching briefs for {selectedDate || "today"} from the archive.</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="tb-card tb-empty-box">
            <h3>No briefs match this filter</h3>
            <p>Try switching the exam tag, category, or edition date above.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "1.25rem" }}>
            {filteredItems.map((item, idx) => (
              <article key={`${item.title}-${idx}`} className="tb-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  <span className="tb-badge">{item.category}</span>
                  <span className="tb-muted" style={{ fontSize: "0.85rem" }}>
                    Source: {item.source}
                    {item.published_date && ` • ${item.published_date}`}
                  </span>
                </div>

                <h2 style={{ marginBottom: "0.6rem" }}>{item.title}</h2>

                {item.exam_tags && item.exam_tags.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      gap: "0.4rem",
                      flexWrap: "wrap",
                      marginBottom: "0.85rem",
                    }}
                  >
                    {item.exam_tags.map((tag) => (
                      <span key={tag} className="tb-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {item.image && (
                  <figure style={{ margin: "0 0 1rem 0" }}>
                    <img
                      src={item.image}
                      alt={item.image_caption || item.title}
                      style={{
                        width: "100%",
                        maxHeight: "300px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                    {item.image_caption && (
                      <figcaption
                        className="tb-muted"
                        style={{
                          fontSize: "0.8rem",
                          marginTop: "0.35rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <ImageIcon size={13} />
                        <span>{item.image_caption}</span>
                      </figcaption>
                    )}
                  </figure>
                )}

                <div style={{ marginBottom: "0.9rem" }}>
                  <strong>Core Fact: </strong>
                  <span>{renderCoreFact(item.core_fact, item.key_figures, idx)}</span>
                </div>

                <div style={{ marginBottom: "0.9rem" }}>
                  <strong>Why It Matters: </strong>
                  <span>{item.why_it_matters}</span>
                </div>

                {item.mermaid_flow && (
                  <div style={{ marginBottom: "1rem" }}>
                    <strong style={{ display: "block", marginBottom: "0.4rem" }}>
                      Cause-to-Impact Flow:
                    </strong>
                    <MermaidChart chart={item.mermaid_flow} />
                  </div>
                )}

                {item.static_gk_dna && item.static_gk_dna.length > 0 && (
                  <div>
                    <strong>Static GK DNA:</strong>
                    <ul style={{ marginTop: "0.4rem", paddingLeft: "1.25rem" }}>
                      {item.static_gk_dna.map((point, pIdx) => (
                        <li key={pIdx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.source_url && (
                  <div
                    style={{
                      marginTop: "1rem",
                      paddingTop: "0.75rem",
                      borderTop: "1px solid rgba(148, 163, 184, 0.25)",
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tb-btn tb-btn-outline"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        textDecoration: "none",
                        fontSize: "0.85rem",
                      }}
                    >
                      <span>Read Original Article</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}