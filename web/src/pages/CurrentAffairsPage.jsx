import { useState } from "react";
import { BookMarked, Calendar, Eye, EyeOff, Image as ImageIcon } from "lucide-react";
import MermaidChart from "../MermaidChart";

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

export default function CurrentAffairsPage({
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
            background: isRevealed ? "rgba(16, 185, 129, 0.15)" : "rgba(148, 163, 184, 0.25)",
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
    <main className="tb-page tb-container">
      {/* Header + Date Picker + Recall Blur */}
      <div className="tb-section-head">
        <div>
          <span className="tb-kicker">
            <BookMarked size={14} style={{ marginRight: "0.35rem" }} />
            Daily Exam Gazette
          </span>
          <h1>Current Affairs</h1>
          <p className="tb-muted">
            Official RSS briefs distilled for Banking/RBI, UPSC, SSC, and State PSC.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.65rem",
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
        </div>
      </div>

      {/* Filter Bar */}
      <div className="tb-filter-bar" style={{ marginBottom: "1.5rem", display: "grid", gap: "0.75rem" }}>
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
                </span>
              </div>

              <h2 style={{ marginBottom: "0.6rem" }}>{item.title}</h2>

              {item.exam_tags && item.exam_tags.length > 0 && (
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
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
            </article>
          ))}
        </div>
      )}
    </main>
  );
}