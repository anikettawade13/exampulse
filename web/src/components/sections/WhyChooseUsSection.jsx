import { WHY_CHOOSE_ITEMS } from "../../data/platformData";

export default function WhyChooseUsSection() {
  return (
    <section className="tb-section tb-section-alt">
      <div className="tb-container">
        <div className="tb-section-head">
          <div>
            <span className="tb-kicker">EDITORIAL STANDARDS</span>
            <h2>Why Serious Aspirants Use ExamPulse</h2>
          </div>
        </div>

        <div className="tb-card-grid-4">
          {WHY_CHOOSE_ITEMS.map((item, idx) => (
            <article key={item.title} className="tb-card">
              <span className="tb-num-stamp">{String(idx + 1).padStart(2, "0")}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}