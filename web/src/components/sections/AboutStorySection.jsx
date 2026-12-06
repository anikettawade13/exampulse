import { TEAM_MEMBERS } from "../../data/platformData";

export default function AboutStorySection() {
  return (
    <>
      <section className="tb-section">
        <div className="tb-container tb-two-col-editorial">
          <div>
            <span className="tb-kicker">OUR EDITORIAL CHARTER</span>
            <h2>Built to Replace Cluttered Prep Portals with Focused Study.</h2>
            <p className="tb-body-p">
              Aspirants preparing for regulatory, banking, and civil service exams often lose
              hours filtering repetitive news feeds and outdated test banks. ExamPulse combines
              the structured test-series rigor of modern edtech platforms with the clarity of a
              print broadsheet.
            </p>
            <p className="tb-body-p">
              Every brief is distilled from official releases (PIB, RBI, SEBI), tagged by
              syllabus pillar, paired with cause-and-effect flowcharts, and linked directly to
              active-recall MCQs and a personal Mistake Vault.
            </p>
          </div>

          <div className="tb-callout-panel">
            <h3>Three Non-Negotiable Principles</h3>
            <ul className="tb-charter-list">
              <li>
                <strong>Primary-Source Accuracy:</strong> Direct citations from government and
                regulatory bulletins.
              </li>
              <li>
                <strong>Active Recall First:</strong> Built-in Recall Blur and instant post-brief
                quizzes.
              </li>
              <li>
                <strong>Distraction-Free Reading:</strong> Warm broadsheet paper contrast
                engineered for long study sessions.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="tb-section tb-section-alt">
        <div className="tb-container">
          <div className="tb-section-head">
            <div>
              <span className="tb-kicker">THE DESK</span>
              <h2>Teams Behind the Platform</h2>
            </div>
          </div>

          <div className="tb-card-grid-3">
            {TEAM_MEMBERS.map((member) => (
              <article key={member.name} className="tb-card">
                <span className="tb-pill">{member.role}</span>
                <h3>{member.name}</h3>
                <p>{member.focus}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}