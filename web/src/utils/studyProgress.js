import { getAuth } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

const STORAGE_KEY = "exam_pulse_study_progress_v1";

export function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getRecentISTDates(count = 7) {
  const dates = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const iso = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
    const label = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
    }).format(d);
    dates.push({ iso, label });
  }
  return dates;
}

export function getDefaultProgress() {
  return {
    dailyGoalBriefs: 5,
    dailyGoalMinutes: 45,
    primaryExamId: "sebi-grade-a-it",
    history: {},
    updatedAt: 0,
  };
}

export function isDayCompleted(dayEntry, progress) {
  if (!dayEntry) return false;
  if (dayEntry.completed) return true;
  const briefsMet = (dayEntry.briefsRead || 0) >= (progress.dailyGoalBriefs || 5);
  const minsMet = (dayEntry.minutesStudied || 0) >= (progress.dailyGoalMinutes || 45);
  return briefsMet || minsMet;
}

export function computeStreakStats(progress) {
  const history = progress.history || {};
  const today = getTodayIST();

  // Helper to step back 1 day from YYYY-MM-DD
  const prevDate = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d - 1));
    return dt.toISOString().slice(0, 10);
  };

  // Current streak: start from today if completed, otherwise check yesterday so streak stays alive all day
  let currentStreak = 0;
  let cursor = isDayCompleted(history[today], progress) ? today : prevDate(today);

  while (isDayCompleted(history[cursor], progress)) {
    currentStreak += 1;
    cursor = prevDate(cursor);
  }

  // Longest streak across all recorded dates
  const completedDates = Object.keys(history)
    .filter((d) => isDayCompleted(history[d], progress))
    .sort();

  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < completedDates.length; i++) {
    if (i === 0) {
      run = 1;
    } else {
      const expectedNext = (() => {
        const [y, m, d] = completedDates[i - 1].split("-").map(Number);
        return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
      })();
      run = completedDates[i] === expectedNext ? run + 1 : 1;
    }
    if (run > longestStreak) longestStreak = run;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    totalCompletedDays: completedDates.length,
  };
}

export function loadLocalProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    return { ...getDefaultProgress(), ...JSON.parse(raw) };
  } catch {
    return getDefaultProgress();
  }
}

export function saveLocalProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (err) {
    console.warn("Could not save progress to localStorage:", err);
  }
}

export async function loadStudyProgress(uid) {
  const local = loadLocalProgress();
  if (!uid) {
    return { data: local, source: "local" };
  }

  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists() && snap.data().study_progress) {
      const remote = { ...getDefaultProgress(), ...snap.data().study_progress };
      // Keep whichever version was updated more recently
      if ((remote.updatedAt || 0) >= (local.updatedAt || 0)) {
        saveLocalProgress(remote);
        return { data: remote, source: "firestore" };
      }
      // Local is newer — push it up to Firestore
      await setDoc(doc(db, "users", uid), { study_progress: local }, { merge: true });
      return { data: local, source: "firestore" };
    }

    // First cloud sync for this user
    if (local.updatedAt > 0) {
      await setDoc(doc(db, "users", uid), { study_progress: local }, { merge: true });
    }
    return { data: local, source: "firestore" };
  } catch (err) {
    console.warn("Firestore unavailable, using localStorage fallback:", err);
    return { data: local, source: "local" };
  }
}

export async function saveStudyProgress(progress, explicitUid = null) {
  const stamped = { ...progress, updatedAt: Date.now() };
  saveLocalProgress(stamped);

  let uid = explicitUid;
  if (!uid) {
    try {
      uid = getAuth().currentUser?.uid || null;
    } catch {
      uid = null;
    }
  }

  if (!uid) {
    return { data: stamped, source: "local" };
  }

  try {
    await setDoc(doc(db, "users", uid), { study_progress: stamped }, { merge: true });
    return { data: stamped, source: "firestore" };
  } catch (err) {
    console.warn("Failed to sync progress to Firestore, saved locally:", err);
    return { data: stamped, source: "local" };
  }
}