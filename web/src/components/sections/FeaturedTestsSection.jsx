import { Link } from "react-router-dom";
import { Clock, HelpCircle, CheckCircle2 } from "lucide-react";
import { FEATURED_TESTS } from "../../data/platformData";

export default function FeaturedTestsSection() {
  return (
    <section className="tb-section">
      <div className="tb-container">
        <div className="tb-section-head">
          <div>
            <span className="tb-kicker">PRACTICE ARENA</span>
            <h2>Featured Mock Test Series</h2>
          </div>
          <Link to="/test-series" className="tb-btn tb-btn-outline">
            Browse Full Catalog
          </Link>
        </div>

        <div className="tb-card-grid-3">
          {FEATURED_TESTS.map((test) => (
            <article key={test.id} className="tb-card tb-test-card">
              <div className="tb-card-top">
                <span className="tb-pill tb-pill-accent">{test.stream}</span>
                <span className="tb-free-tag">{test.freeCount} Free Tests</span>
              </div>

              <h3>{test.title}</h3>

              <div className="tb-test-meta">
                <span><HelpCircle size={13} /> {test.totalTests} Total Tests</span>
                <span><Clock size={13} /> {test.duration}</span>
              </div>

              <ul className="tb-mini-list">
                {test.highlights.map((h, i) => (
                  <li key={i}><CheckCircle2 size={13} /> {h}</li>
                ))}
              </ul>

              <Link to="/test-series" className="tb-btn tb-btn-solid tb-btn-block">
                Attempt Free Mock
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}