import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Flame,
  HardDrive,
  Newspaper,
  Plus,
  RotateCcw,
  Settings,
  ShieldAlert,
  Target,
  Trophy,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import { TARGET_EXAM_OPTIONS, useAuth } from "../context/AuthContext";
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
  const { user, updateTargetExam } = useAuth();
  const userId = user?.uid || null;

  const [progress, setProgress] = useState(() => loadLocalProgress());
  const [syncSource, setSyncSource] = useState("local");
  const [saving, setSaving] = useState(false);

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalBriefsInput, setGoalBriefsInput] = useState(progress.dailyGoalBriefs);
  const [goalMinutesInput, setGoalMinutesInput] = useState(
    progress.dailyGoalMinutes
  );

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
      ((todayStats.minutesStudied || 0) /
        Math.max(1, progress.dailyGoalMinutes)) *
        100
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
      {/* Aspirant Desk Header */}
      <section className="border-b border-slate-200 bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Protected Aspirant Desk
              </span>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Welcome back, {user?.name || "Aspirant"}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {user?.email} · IST Date: {today}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Target Exam Quick Switcher */}
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                <Target className="h-4 w-4 text-indigo-600" />
                <select
                  aria-label="Primary Target Exam"
                  value={user?.targetExam || "SEBI Grade A (IT)"}
                  onChange={(e) => updateTargetExam(e.target.value)}
                  className="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer"
                >
                  {TARGET_EXAM_OPTIONS.map((exam) => (
                    <option key={exam} value={exam}>
                      {exam}
                    </option>
                  ))}
                </select>
              </label>

              {/* Sync Badge */}
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                  syncSource === "firestore"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {syncSource === "firestore" ? (
                  <Cloud className="h-4 w-4" />
                ) : (
                  <HardDrive className="h-4 w-4" />
                )}
                <span>
                  {saving
                    ? "Saving..."
                    : syncSource === "firestore"
                    ? "Synced to Cloud"
                    : "Saved Locally"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Streak & Study Goal Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Daily Reading Streak Card */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
                  <Flame className="h-4 w-4" />
                  Daily Reading Streak
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  Best: {streakStats.longestStreak}d · Active:{" "}
                  {streakStats.totalCompletedDays}d
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-5xl font-extrabold text-slate-900">
                  {streakStats.currentStreak}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {streakStats.currentStreak === 1 ? "day" : "days"} in a row
                </span>
              </div>

              {/* 7-Day Activity Strip */}
              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Last 7 Days (IST)
                </p>
                <div className="grid grid-cols-7 gap-2">
                  {recentDays.map(({ iso, label }) => {
                    const done = isDayCompleted(progress.history?.[iso], progress);
                    const isToday = iso === today;
                    return (
                      <div
                        key={iso}
                        title={`${iso}: ${done ? "Goal met" : "Not completed"}`}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border py-2.5 text-center transition-colors ${
                          done
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : isToday
                            ? "border-indigo-400 bg-indigo-50/60 text-indigo-900"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                      >
                        <span className="text-[11px] font-bold">{label}</span>
                        <CheckCircle2
                          className={`h-4 w-4 ${done ? "opacity-100" : "opacity-25"}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleToggleDayComplete}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors sm:w-auto cursor-pointer ${
                  todayCompleted
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {todayCompleted
                    ? "Today's Streak Completed"
                    : "Mark Today Done"}
                </span>
              </button>
            </div>
          </article>

          {/* Daily Study Goal Card */}
          <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                  <Target className="h-4 w-4" />
                  Daily Study Goal
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingGoal((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>{editingGoal ? "Close" : "Edit"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToday}
                    title="Reset today's counters"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {editingGoal && (
                <form
                  onSubmit={handleSaveGoals}
                  className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-700">
                      <span>Daily Briefs Target</span>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={goalBriefsInput}
                        onChange={(e) => setGoalBriefsInput(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-700">
                      <span>Daily Minutes</span>
                      <input
                        type="number"
                        min="5"
                        max="600"
                        step="5"
                        value={goalMinutesInput}
                        onChange={(e) => setGoalMinutesInput(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                      />
                    </label>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      Save Targets
                    </button>
                  </div>
                </form>
              )}

              {/* Briefs Progress */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    Current Affairs Briefs
                  </span>
                  <span className="font-bold text-slate-700">
                    {todayStats.briefsRead || 0} / {progress.dailyGoalBriefs}{" "}
                    <span className="text-xs text-slate-400">
                      ({briefsPercent}%)
                    </span>
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${briefsPercent}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleLogBriefs(1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> 1 Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogBriefs(3)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> 3 Briefs
                  </button>
                </div>
              </div>

              {/* Minutes Progress */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <Clock className="h-4 w-4 text-emerald-600" />
                    Focused Study Time
                  </span>
                  <span className="font-bold text-slate-700">
                    {todayStats.minutesStudied || 0} / {progress.dailyGoalMinutes}{" "}
                    min{" "}
                    <span className="text-xs text-slate-400">
                      ({minutesPercent}%)
                    </span>
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${minutesPercent}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleLogMinutes(15)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> 15 min
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogMinutes(30)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> 30 min
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Summary KPI Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Newspaper className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Daily Gazette
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                {items.length} Unique Briefs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Non-repeated official PIB, RBI &amp; SEBI briefs in newspaper style.
              </p>
            </div>
            <Link
              to="/current-affairs"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              <span>Open Broadsheet Gazette</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Mistake Vault
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                {mistakeVault.length} Saved Topics
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Re-attempt missed questions until your accuracy hits 100%.
              </p>
            </div>
            <Link
              to="/test-series"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              <span>Launch Mistake Re-Test</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Target className="h-5 w-5" />
              </span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Target Track
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                {user?.targetExam || selectedExam}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore 2026–2027 notification windows &amp; syllabus patterns.
              </p>
            </div>
            <Link
              to="/exams"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              <span>Browse Exam Directory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
