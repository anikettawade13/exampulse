import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, RotateCcw, Trash2, Play, Award } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { FEATURED_TESTS } from "../data/platformData";

export default function TestSeriesPage({
  items,
  filteredItems,
  selectedExam,
  setSelectedExam,
  selectedCategory,
  setSelectedCategory,
  mistakeVault,
  setMistakeVault,
  onRecordMistake,
}) {
  const [poolMode, setPoolMode] = useState("filtered");
  const [questionLimit, setQuestionLimit] = useState(5);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const availableQuestions = useMemo(() => {
    const sourcePool =
      poolMode === "vault"
        ? items.filter((item) => mistakeVault.includes(item.title))
        : filteredItems;

    const flat = [];
    sourcePool.forEach((item, itemIdx) => {
      (item.mcqs || []).forEach((mcq, qIdx) => {
        flat.push({
          id: `${itemIdx}-${qIdx}-${mcq.question.slice(0, 18)}`,
          briefTitle: item.title,
          category: item.category,
          question: mcq.question,
          options: mcq.options,
          answer: mcq.answer,
          explanation: mcq.explanation,
        });
      });
    });
    return flat;
  }, [items, filteredItems, poolMode, mistakeVault]);

  const startTest = () => {
    const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
    const chosen =
      questionLimit === "all" ? shuffled : shuffled.slice(0, Number(questionLimit));
    setActiveQuestions(chosen);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelect = (qId, option) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: option }));
  };

  const handleSubmitTest = () => {
    activeQuestions.forEach((q) => {
      if (answers[q.id] !== q.answer) {
        onRecordMistake(q.briefTitle);
      }
    });
    setSubmitted(true);
  };

  const answeredCount = activeQuestions.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const scoreCount = activeQuestions.filter((q) => answers[q.id] === q.answer).length;

  return (
    <MainLayout>
      <section className="tb-section tb-section-compact">
        <div className="tb-container">
          <span className="tb-kicker">MOCK TEST SERIES &amp; DRILL STUDIO</span>
          <h1>Practice Tests &amp; Mistake Vault</h1>

          <div className="tb-filter-bar">
            <div className="tb-filter-group">
              <span className="tb-filter-label">EXAM:</span>
              {["All", "Banking/RBI", "UPSC", "SSC", "State PSC"].map((exam) => (
                <button
                  key={exam}
                  type="button"
                  className={`tb-filter-pill ${selectedExam === exam ? "active" : ""}`}
                  onClick={() => setSelectedExam(exam)}
                >
                  {exam}
                </button>
              ))}
            </div>
          </div>

          <div className="tb-card-grid-3 tb-mt-lg">
            {FEATURED_TESTS.map((pack) => (
              <article key={pack.id} className="tb-card tb-test-card">
                <div className="tb-card-top">
                  <span className="tb-pill tb-pill-accent">{pack.stream}</span>
                  <span className="tb-free-tag">{pack.freeCount} Free</span>
                </div>
                <h3>{pack.title}</h3>
                <p className="tb-muted-sm">
                  {pack.totalTests} Tests · {pack.duration}
                </p>
                <button
                  type="button"
                  className="tb-btn tb-btn-outline tb-btn-block"
                  onClick={() => {
                    setSelectedCategory("All");
                    setPoolMode("filtered");
                    startTest();
                  }}
                >
                  Launch Practice Set
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="tb-section tb-section-alt">
        <div className="tb-container tb-studio-grid">
          <aside className="tb-studio-sidebar">
            <div className="tb-card">
              <div className="tb-panel-head">
                <span>Test Builder</span>
                <span className="tb-pill">Live</span>
              </div>

              <label className="tb-field">
                <span>Question Source</span>
                <select
                  value={poolMode}
                  onChange={(e) => setPoolMode(e.target.value)}
                >
                  <option value="filtered">
                    Current Edition ({filteredItems.length} briefs)
                  </option>
                  <option value="vault">
                    Mistake Vault ({mistakeVault.length} saved)
                  </option>
                </select>
              </label>

              <label className="tb-field">
                <span>Questions Count</span>
                <select
                  value={questionLimit}
                  onChange={(e) => setQuestionLimit(e.target.value)}
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value="all">All ({availableQuestions.length})</option>
                </select>
              </label>

              <button
                type="button"
                className="tb-btn tb-btn-solid tb-btn-block"
                onClick={startTest}
                disabled={availableQuestions.length === 0}
              >
                <Play size={14} /> Generate Test
              </button>
            </div>

            <div className="tb-card tb-mt-md">
              <div className="tb-panel-head">
                <span>Mistake Vault ({mistakeVault.length})</span>
                {mistakeVault.length > 0 && (
                  <button
                    type="button"
                    className="tb-link-danger"
                    onClick={() => setMistakeVault([])}
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                )}
              </div>
              {mistakeVault.length === 0 ? (
                <p className="tb-muted-sm">No mistakes saved yet.</p>
              ) : (
                <ul className="tb-vault-list">
                  {mistakeVault.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <div className="tb-studio-main">
            {activeQuestions.length === 0 ? (
              <div className="tb-card tb-empty-box">
                <h3>Ready to Start a Practice Session</h3>
                <p>
                  {availableQuestions.length} questions available for{" "}
                  <strong>{selectedExam}</strong> ({selectedCategory}).
                </p>
                <button
                  type="button"
                  className="tb-btn tb-btn-solid"
                  onClick={startTest}
                  disabled={availableQuestions.length === 0}
                >
                  <Play size={14} /> Start Test Now
                </button>
              </div>
            ) : (
              <div className="tb-session">
                <div className="tb-session-top">
                  <div>
                    <span className="tb-kicker">
                      Answered {answeredCount}/{activeQuestions.length}
                    </span>
                    <h2>Practice Session · {selectedExam}</h2>
                  </div>
                  {submitted && (
                    <div className="tb-score-box">
                      <Award size={18} />
                      <span>
                        Score: <strong>{scoreCount}</strong> / {activeQuestions.length}
                      </span>
                    </div>
                  )}
                </div>

                {activeQuestions.map((q, idx) => {
                  const picked = answers[q.id];
                  return (
                    <article key={q.id} className="tb-card tb-q-card">
                      <div className="tb-q-meta">
                        <span>Q{idx + 1}</span>
                        <span>·</span>
                        <span>{q.category}</span>
                        <span>·</span>
                        <span>{q.briefTitle}</span>
                      </div>
                      <p className="tb-q-text">{q.question}</p>

                      <div className="tb-options-grid">
                        {q.options.map((opt) => {
                          let cls = "";
                          if (!submitted && picked === opt) cls = "selected";
                          else if (submitted) {
                            if (opt === q.answer) cls = "correct";
                            else if (opt === picked) cls = "wrong";
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              className={`tb-option-btn ${cls}`}
                              onClick={() => handleSelect(q.id, opt)}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div className="tb-rationale">
                          {picked === q.answer ? (
                            <CheckCircle2 size={15} className="ok" />
                          ) : (
                            <XCircle size={15} className="err" />
                          )}
                          <span>{q.explanation}</span>
                        </div>
                      )}
                    </article>
                  );
                })}

                <div>
                  {!submitted ? (
                    <button
                      type="button"
                      className="tb-btn tb-btn-solid tb-btn-lg"
                      onClick={handleSubmitTest}
                    >
                      Submit Test
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="tb-btn tb-btn-solid tb-btn-lg"
                      onClick={startTest}
                    >
                      <RotateCcw size={14} /> New Practice Set
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}