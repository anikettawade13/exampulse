import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import HomePage from "./pages/HomePage";
import ExamsPage from "./pages/ExamsPage";
import TestSeriesPage from "./pages/TestSeriesPage";
import CurrentAffairsPage from "./pages/CurrentAffairsPage";
import StudyPage from "./pages/StudyPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import { filterItemsByDate, loadAllUniqueNews } from "./utils/caFeedUtils";
import {
  loadLocalMistakeVault,
  persistMistakeVault,
  syncMistakeVaultFromCloud,
} from "./utils/studyProgress";

function AppShell() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("All");
  const [loadingCa, setLoadingCa] = useState(true);
  const [selectedExam, setSelectedExam] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [mistakeVault, setMistakeVault] = useState(() => loadLocalMistakeVault());

  // Hydrate Mistake Vault from Firestore when user signs in
  useEffect(() => {
    let active = true;
    async function hydrateVault() {
      const merged = await syncMistakeVaultFromCloud(user?.uid || null);
      if (active) setMistakeVault(merged);
    }
    hydrateVault();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  // Load all non-repeated news across recent Firestore editions (with local JSON fallback)
  useEffect(() => {
    let active = true;

    async function loadNews() {
      setLoadingCa(true);
      let fallbackItems = [];

      try {
        const res = await fetch("/data/daily_ca.json");
        if (res.ok) {
          const localData = await res.json();
          fallbackItems = (localData.items || []).map((item) => ({
            ...item,
            edition_date: item.edition_date || localData.date || "",
          }));
        }
      } catch {
        // Optional fallback when Firestore is reachable
      }

      const { items: uniqueItems, availableDates: dates } =
        await loadAllUniqueNews(fallbackItems, 30);

      if (active) {
        setItems(uniqueItems);
        setAvailableDates(dates);
        setLoadingCa(false);
      }
    }

    loadNews();
    return () => {
      active = false;
    };
  }, []);

  const updateMistakeVault = (updater) => {
    setMistakeVault((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      persistMistakeVault(next, user?.uid || null);
      return next;
    });
  };

  const recordMistake = (briefTitle) => {
    if (!briefTitle) return;
    updateMistakeVault((prev) =>
      prev.includes(briefTitle) ? prev : [...prev, briefTitle]
    );
  };

  const filteredItems = useMemo(() => {
    const dateScoped = filterItemsByDate(items, selectedDate);
    return dateScoped.filter((item) => {
      const examMatch =
        selectedExam === "All" || (item.exam_tags || []).includes(selectedExam);
      const catMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      return examMatch && catMatch;
    });
  }, [items, selectedDate, selectedExam, selectedCategory]);

  const sharedProps = {
    items,
    filteredItems,
    availableDates,
    selectedDate,
    setSelectedDate,
    loadingCa,
    selectedExam,
    setSelectedExam,
    selectedCategory,
    setSelectedCategory,
    mistakeVault,
    setMistakeVault: updateMistakeVault,
    onRecordMistake: recordMistake,
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage itemsCount={items.length} />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/test-series" element={<TestSeriesPage {...sharedProps} />} />
        <Route
          path="/current-affairs"
          element={<CurrentAffairsPage {...sharedProps} />}
        />
        <Route path="/study" element={<StudyPage onRecordMistake={recordMistake} mistakeVault={mistakeVault} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage
                items={items}
                mistakeVault={mistakeVault}
                selectedExam={selectedExam}
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<HomePage itemsCount={items.length} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
