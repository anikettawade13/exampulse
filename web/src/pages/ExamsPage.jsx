import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { EXAM_CATEGORIES } from "../data/platformData";

export default function ExamsPage() {
  const [activeTag, setActiveTag] = useState("All");
  const tags = ["All", ...EXAM_CATEGORIES.map((c) => c.tag)];

  const visibleStreams =
    activeTag === "All"
      ? EXAM_CATEGORIES
      : EXAM_CATEGORIES.filter((c) => c.tag === activeTag);

  return (
    <MainLayout>
      <section className="tb-section">
        <div className="tb-container">
          <div className="tb-section-head">
            <div>
              <span className="tb-kicker">SYLLABUS &amp; EXAM DIRECTORY</span>
              <h1>Supported Competitive Exams</h1>
            </div>
          </div>

          <div className="tb-filter-row">
            {tags.map((tag) => (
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

          <div className="tb-card-grid-2">
            {visibleStreams.map((stream) => (
              <article key={stream.id} className="tb-card">
                <div className="tb-card-top">
                  <span className="tb-pill">{stream.tag}</span>
                  <span className="tb-muted-sm">{stream.testCount} Practice Tests</span>
                </div>
                <h2>{stream.title}</h2>
                <p>{stream.examsList}</p>
                <div className="tb-card-actions">
                  <Link to="/test-series" className="tb-btn tb-btn-solid">
                    Practice Tests <ArrowUpRight size={14} />
                  </Link>
                  <Link to="/current-affairs" className="tb-btn tb-btn-outline">
                    Read Gazette
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}