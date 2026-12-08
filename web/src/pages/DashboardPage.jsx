import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Flame,
  HardDrive,
  Plus,
  RotateCcw,
  Settings,
  Target,
  Trophy,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { useAuth } from "../context/AuthContext";
import {
  computeStreakStats,
  getRecentISTDates,
  getTodayIST,
  isDayCompleted,
  loadLocalProgress,
  loadStudyProgress,
  saveStudyProgress,
} from "../utils/studyProgress";

export default function DashboardPage({
  items = [],
  mistakeVault = [],
  selectedExam = "All",
}) {
  const { user } = useAuth();
  const userId = user?.uid || null;

  const [progress, setProgress] = useState(() => loadLocalProgress());
  const [syncSource, setSyncSource] = useState("local");
  const [saving, setSaving] = useState(false);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalBriefsInput, setGoalBriefsInput] = useState(progress.dailyGoalBriefs);
  const [goalMinutesInput, setGoalMinutesInput] = useState(progress.dailyGoalMinutes);

  const today = getTodayIST();
  const recentDays = useMemo(() => getRecentISTDates(7), []);

  useEffect(() => {
    let active = true;

    async function hydrateProgress() {
      const { data, source } = await loadStudyProgress(userId);
      if (!active) return;
      setProgress(data);
      setSyncSource(source);
      setGoalBriefsInput(data.dailyGoalBriefs);
      setGoalMinutesInput(data.dailyGoalMinutes);
    }

    hydrateProgress();
    return () => {
      active = false;
    };
  }, [userId]);

  const todayStats = progress.history?.[today] || {
    briefsRead: 0,
    minutesStudied: 0,
    completed: false,
  };

  const streakStats = useMemo(() => computeStreakStats(progress), [progress]);
  const todayCompleted = isDayCompleted(todayStats, progress);

  const briefsPercent = Math.min(
    100,
    Math.round(
      ((todayStats.briefsRead || 0) / Math.max(1, progress.dailyGoalBriefs)) * 100
    )
  );
  const minutesPercent = Math.min(
    100,
    Math.round(
      ((todayStats.minutesStudied || 0) / Math.max(1, progress.dailyGoalMinutes)) * 100
    )
  );

  const persistUpdate = async (updater) => {
    setSaving(true);
    const next = updater(progress);
    setProgress(next);
    const { source } = await saveStudyProgress(next, userId);
    setSyncSource(source);
    setSaving(false);
  };

  const handleLogBriefs = (delta) => {
    persistUpdate((prev) => {
      const current = prev.history?.[today] || {
        briefsRead: 0,
        minutesStudied: 0,
        completed: false,
      };
      const nextBriefs = Math.max(0, (current.briefsRead || 0) + delta);
      const nextDay = {
        ...current,
        briefsRead: nextBriefs,
        completed:
          current.completed ||
          nextBriefs >= prev.dailyGoalBriefs ||
          (current.minutesStudied || 0) >= prev.dailyGoalMinutes,
      };
      return {
        ...prev,
        history: { ...prev.history, [today]: nextDay },
      };
    });
  };

  const handleLogMinutes = (delta) => {
    persistUpdate((prev) => {
      const current = prev.history?.[today] || {
        briefsRead: 0,
        minutesStudied: 0,
        completed: false,
      };
      const nextMinutes = Math.max(0, (current.minutesStudied || 0) + delta);
      const nextDay = {
        ...current,
        minutesStudied: nextMinutes,
        completed:
          current.completed ||
          (current.briefsRead || 0) >= prev.dailyGoalBriefs ||
          nextMinutes >= prev.dailyGoalMinutes,
      };
      return {
        ...prev,
        history: { ...prev.history, [today]: nextDay },
      };
    });
  };

  const handleToggleDayComplete = () => {
    persistUpdate((prev) => {
      const current = prev.history?.[today] || {
        briefsRead: 0,
        minutesStudied: 0,
        completed: false,
      };
      const nextCompleted = !isDayCompleted(current, prev);
      const nextDay = {
        ...current,
        briefsRead: nextCompleted
          ? Math.max(current.briefsRead || 0, prev.dailyGoalBriefs)
          : 0,
        minutesStudied: nextCompleted
          ? Math.max(current.minutesStudied || 0, prev.dailyGoalMinutes)
          : 0,
        completed: nextCompleted,
      };
      return {
        ...prev,
        history: { ...prev.history, [today]: nextDay },
      };
    });
  };

  const handleSaveGoals = (e) => {
    e.preventDefault();
    const safeBriefs = Math.max(1, Math.min(50, Number(goalBriefsInput) || 5));
    const safeMinutes = Math.max(5, Math.min(600, Number(goalMinutesInput) || 45));
    persistUpdate((prev) => ({
      ...prev,
      dailyGoalBriefs: safeBriefs,
      dailyGoalMinutes: safeMinutes,
    }));
    setEditingGoal(false);
  };

  const handleResetToday = () => {
    persistUpdate((prev) => ({
      ...prev,
      history: {
        ...prev.history,
        [today]: { briefsRead: 0, minutesStudied: 0, completed: false },
      },
    }));
  };

  return (
    <MainLayout>
      <section className="tb-section">
        <div className="tb-container">
          <div className="tb-section-head">
            <div>
              <span className="tb-kicker">PROTECTED ASPIRANT DESK</span>
              <h1>Welcome, {user?.name || user?.displayName || "Aspirant"}</h1>
              <p className="tb-muted-sm">
                Signed in as {user?.email || "Guest"} · Primary Track:{" "}
                {user?.targetExam || selectedExam}
              </p>
            </div>

            <span
              className="tb-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
              title={
                syncSource === "firestore"
                  ? "Synced to Firestore under your account"
                  : "Saved in this browser's localStorage"
              }
            >
              {syncSource === "firestore" ? <Cloud size={14} /> : <HardDrive size={14} />}
              <span>
                {saving
                  ? "Saving..."
                  : syncSource === "firestore"
                  ? "Synced to Firestore"
                  : "Saved Locally"}
              </span>
            </span>
          </div>

          {/* Daily Streak & Study Goal Row */}
          <div className="tb-card-grid-2 tb-mt-lg">
            {/* Daily Reading Streak Card */}
            <article className="tb-card" style={{ display: "grid", gap: "1rem" }}>
              <div className="tb-card-top">
                <span
                  className="tb-kicker"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  <Flame size={14} />
                  <span>DAILY READING STREAK</span>
                </span>
                <span
                  className="tb-muted-sm"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                >
                  <Trophy size={13} />
                  Best: {streakStats.longestStreak}d · Active: {streakStats.totalCompletedDays}d
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                <span style={{ fontSize: "2.4rem", fontWeight: 800, lineHeight: 1 }}>
                  {streakStats.currentStreak}
                </span>
                <span className="tb-muted-sm">
                  {streakStats.currentStreak === 1 ? "day" : "days"} in a row
                </span>
              </div>

              {/* 7-Day Activity Strip */}
              <div>
                <div className="tb-muted-sm" style={{ marginBottom: "0.45rem" }}>
                  Last 7 Days (IST)
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "0.4rem",
                  }}
                >
                  {recentDays.map(({ iso, label }) => {
                    const done = isDayCompleted(progress.history?.[iso], progress);
                    const isToday = iso === today;
                    return (
                      <div
                        key={iso}
                        title={`${iso}: ${done ? "Goal met" : "Not completed"}`}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "0.3rem",
                          padding: "0.45rem 0.25rem",
                          borderRadius: "8px",
                          border: isToday
                            ? "1.5px solid #18181b"
                            : "1px solid rgba(24, 24, 27, 0.14)",
                          background: done ? "#18181b" : "rgba(24, 24, 27, 0.03)",
                          color: done ? "#faf8f3" : "inherit",
                        }}
                      >
                        <span style={{ fontSize: "0.72rem", fontWeight: 600 }}>
                          {label}
                        </span>
                        <CheckCircle2 size={15} style={{ opacity: done ? 1 : 0.25 }} />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="tb-card-actions">
                <button
                  type="button"
                  className={`tb-btn ${todayCompleted ? "tb-btn-outline" : "tb-btn-solid"}`}
                  onClick={handleToggleDayComplete}
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                >
                  <CheckCircle2 size={15} />
                  <span>
                    {todayCompleted ? "Today's Streak Done" : "Mark Today Done"}
                  </span>
                </button>
              </div>
            </article>

            {/* Daily Study Goal Card */}
            <article className="tb-card" style={{ display: "grid", gap: "1rem" }}>
              <div className="tb-card-top">
                <span
                  className="tb-kicker"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  <Target size={14} />
                  <span>DAILY STUDY GOAL</span>
                </span>

                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={() => setEditingGoal((prev) => !prev)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      padding: "0.3rem 0.65rem",
                      fontSize: "0.8rem",
                    }}
                  >
                    <Settings size={13} />
                    <span>{editingGoal ? "Close" : "Edit Goal"}</span>
                  </button>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={handleResetToday}
                    title="Reset today's counters"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "0.3rem 0.5rem",
                    }}
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>

              {editingGoal && (
                <form
                  onSubmit={handleSaveGoals}
                  style={{
                    padding: "0.75rem",
                    borderRadius: "8px",
                    background: "rgba(24, 24, 27, 0.04)",
                    border: "1px solid rgba(24, 24, 27, 0.12)",
                    display: "grid",
                    gap: "0.65rem",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "0.65rem",
                    }}
                  >
                    <label style={{ fontSize: "0.82rem", display: "grid", gap: "0.25rem" }}>
                      <span>Daily Briefs Target</span>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={goalBriefsInput}
                        onChange={(e) => setGoalBriefsInput(e.target.value)}
                        style={{
                          padding: "0.4rem 0.55rem",
                          borderRadius: "6px",
                          border: "1px solid rgba(24, 24, 27, 0.25)",
                          font: "inherit",
                        }}
                      />
                    </label>
                    <label style={{ fontSize: "0.82rem", display: "grid", gap: "0.25rem" }}>
                      <span>Daily Study Minutes</span>
                      <input
                        type="number"
                        min="5"
                        max="600"
                        step="5"
                        value={goalMinutesInput}
                        onChange={(e) => setGoalMinutesInput(e.target.value)}
                        style={{
                          padding: "0.4rem 0.55rem",
                          borderRadius: "6px",
                          border: "1px solid rgba(24, 24, 27, 0.25)",
                          font: "inherit",
                        }}
                      />
                    </label>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="tb-btn tb-btn-solid">
                      Save Targets
                    </button>
                  </div>
                </form>
              )}

              {/* Briefs Progress */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.88rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <BookOpen size={14} />
                    <strong>Current Affairs Briefs</strong>
                  </span>
                  <span>
                    {todayStats.briefsRead || 0} / {progress.dailyGoalBriefs} ({briefsPercent}%)
                  </span>
                </div>
                <div
                  style={{
                    height: "9px",
                    borderRadius: "999px",
                    background: "rgba(24, 24, 27, 0.12)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${briefsPercent}%`,
                      height: "100%",
                      background: "#18181b",
                      transition: "width 0.25s ease",
                    }}
                  />
                </div>
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={() => handleLogBriefs(1)}
                    style={{ fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <Plus size={13} /> 1 Brief
                  </button>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={() => handleLogBriefs(3)}
                    style={{ fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <Plus size={13} /> 3 Briefs
                  </button>
                </div>
              </div>

              {/* Study Minutes Progress */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.88rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <Clock size={14} />
                    <strong>Focused Study Time</strong>
                  </span>
                  <span>
                    {todayStats.minutesStudied || 0} / {progress.dailyGoalMinutes} min ({minutesPercent}%)
                  </span>
                </div>
                <div
                  style={{
                    height: "9px",
                    borderRadius: "999px",
                    background: "rgba(24, 24, 27, 0.12)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${minutesPercent}%`,
                      height: "100%",
                      background: "#18181b",
                      transition: "width 0.25s ease",
                    }}
                  />
                </div>
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={() => handleLogMinutes(15)}
                    style={{ fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <Plus size={13} /> 15 min
                  </button>
                  <button
                    type="button"
                    className="tb-btn tb-btn-outline"
                    onClick={() => handleLogMinutes(30)}
                    style={{ fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <Plus size={13} /> 30 min
                  </button>
                </div>
              </div>
            </article>
          </div>

          {/* Existing Summary Row */}
          <div className="tb-card-grid-3 tb-mt-lg">
            <div className="tb-card">
              <span className="tb-kicker">DAILY GAZETTE</span>
              <h2>{items.length} Briefs Ready</h2>
              <p>Latest structured briefs from official feeds.</p>
              <Link to="/current-affairs" className="tb-btn tb-btn-outline">
                Open Current Affairs
              </Link>
            </div>

            <div className="tb-card">
              <span className="tb-kicker">MISTAKE VAULT</span>
              <h2>{mistakeVault.length} Saved Topics</h2>
              <p>Review missed topics in a focused re-test.</p>
              <Link to="/test-series" className="tb-btn tb-btn-solid">
                Go to Test Series
              </Link>
            </div>

            <div className="tb-card">
              <span className="tb-kicker">EXAM TARGET</span>
              <h2>{user?.targetExam || selectedExam}</h2>
              <p>Active filter across tests and current affairs.</p>
              <Link to="/exams" className="tb-btn tb-btn-outline">
                Browse Exam Streams
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}