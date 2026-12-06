import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { EXAM_CATEGORIES } from "../../data/platformData";

export default function ExamCategoriesSection() {
  return (
    <section className="tb-section tb-section-alt">
      <div className="tb-container">
        <div className="tb-section-head">
          <div>
            <span className="tb-kicker">EXAM DIRECTORIES</span>
            <h2>Popular Exam Streams</h2>
          </div>
          <Link to="/exams" className="tb-link-arrow">
            View All Exams <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="tb-card-grid-4">
          {EXAM_CATEGORIES.map((cat) => (
            <article key={cat.id} className="tb-card">
              <div className="tb-card-top">
                <span className="tb-pill">{cat.tag}</span>
                <span className="tb-muted-sm">{cat.testCount} Tests</span>
              </div>
              <h3>{cat.title}</h3>
              <p>{cat.examsList}</p>
              <Link to="/test-series" className="tb-card-link">
                Open Test Series <ArrowUpRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}