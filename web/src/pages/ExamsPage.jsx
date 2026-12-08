import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  Layers,
  Search,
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
      <section className="tb-section">
        <div className="tb-container">
          <div className="tb-section-head">
            <div>
              <span className="tb-kicker">SYLLABUS &amp; EXAM DIRECTORY</span>
              <h1>Supported Competitive Exams</h1>
              <p className="tb-muted-sm">
                Patterns, selection stages, and 2026–2027 schedules for IT Officer
                and major Indian government exams.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.5rem 0.8rem",
                border: "1px solid rgba(24, 24, 27, 0.2)",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.65)",
                minWidth: "260px",
              }}
            >
              <Search size={15} style={{ opacity: 0.6, flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SEBI IT, IBPS SO, NIC, UPSC..."
                style={{
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  width: "100%",
                  font: "inherit",
                  fontSize: "0.9rem",
                }}
              />
            </div>
          </div>

          <div className="tb-filter-row">
            {EXAM_TRACKS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tb-filter-pill ${activeTag === tag ? "active" : ""}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          {visibleExams.length === 0 ? (
            <div className="tb-card tb-empty-box">
              <h3>No matching exams found</h3>
              <p className="tb-muted-sm">
                Try clearing the search box or switching the exam track filter.
              </p>
            </div>
          ) : (
            <div className="tb-card-grid-2">
              {visibleExams.map((exam) => (
                <article
                  key={exam.id}
                  className="tb-card"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "0.85rem",
                  }}
                >
                  <div>
                    <div className="tb-card-top">
                      <span className="tb-pill">{exam.track}</span>
                      <span className="tb-muted-sm">{exam.dates.frequency}</span>
                    </div>

                    <h2 style={{ marginBottom: "0.2rem" }}>{exam.name}</h2>
                    <p className="tb-muted-sm" style={{ marginBottom: "0.85rem" }}>
                      {exam.conductor}
                    </p>

                    {/* Selection Stages */}
                    <div style={{ marginBottom: "0.85rem" }}>
                      <div
                        className="tb-kicker"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <Layers size={12} />
                        <span>SELECTION STAGES</span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        {exam.stages.map((stage, idx) => (
                          <span
                            key={stage}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.35rem",
                            }}
                          >
                            <span className="tb-pill">{stage}</span>
                            {idx < exam.stages.length - 1 && (
                              <span style={{ opacity: 0.45 }}>→</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Exam Pattern */}
                    <div style={{ marginBottom: "0.85rem" }}>
                      <div
                        className="tb-kicker"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <BookOpen size={12} />
                        <span>EXAM PATTERN</span>
                      </div>
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: "1.15rem",
                          display: "grid",
                          gap: "0.3rem",
                          fontSize: "0.9rem",
                          lineHeight: 1.45,
                        }}
                      >
                        {exam.pattern.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>

                    {/* 2026-2027 Key Dates */}
                    <div
                      style={{
                        padding: "0.65rem 0.8rem",
                        borderRadius: "8px",
                        background: "rgba(24, 24, 27, 0.04)",
                        border: "1px solid rgba(24, 24, 27, 0.12)",
                        fontSize: "0.86rem",
                        display: "grid",
                        gap: "0.25rem",
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          fontWeight: 700,
                        }}
                      >
                        <Calendar size={13} />
                        <span>2026–2027 Schedule</span>
                      </div>
                      <div>
                        <strong>Notification:</strong> {exam.dates.notification}
                      </div>
                      <div>
                        <strong>Exam Window:</strong> {exam.dates.examWindow}
                      </div>
                    </div>
                  </div>

                  <div className="tb-card-actions" style={{ flexWrap: "wrap" }}>
                    <Link to="/test-series" className="tb-btn tb-btn-solid">
                      Practice Tests <ArrowUpRight size={14} />
                    </Link>
                    <Link to="/current-affairs" className="tb-btn tb-btn-outline">
                      Read Gazette
                    </Link>
                    <a
                      href={exam.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tb-btn tb-btn-outline"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      Official Site <ExternalLink size={13} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}