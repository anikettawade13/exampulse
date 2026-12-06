import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import HomePage from "./pages/HomePage";
import ExamsPage from "./pages/ExamsPage";
import TestSeriesPage from "./pages/TestSeriesPage";
import CurrentAffairsPage from "./pages/CurrentAffairsPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import "./App.css";

export default function App() {
  const [items, setItems] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [loadingCa, setLoadingCa] = useState(true);
  const [selectedExam, setSelectedExam] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [mistakeVault, setMistakeVault] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("exam_pulse_mistakes") || "[]");
    } catch {
      return [];
    }
  });

  // 1. Load available edition dates from Firestore (fallback to local JSON)
  useEffect(() => {
    let active = true;

    async function loadDates() {
      try {
        const q = query(collection(db, "daily_ca"), orderBy("date", "desc"));
        const snap = await getDocs(q);
        const dates = snap.docs.map((d) => d.id);

        if (active && dates.length > 0) {
          setAvailableDates(dates);
          setSelectedDate(dates[0]);
          return;
        }
      } catch (err) {
        console.warn("Firestore unavailable, falling back to local JSON:", err);
      }

      try {
        const res = await fetch("/data/daily_ca.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (active) {
          setItems(data.items || []);
          if (data.date) {
            setAvailableDates([data.date]);
            setSelectedDate(data.date);
          }
        }
      } catch (err) {
        console.error("Failed to load local daily_ca.json:", err);
      } finally {
        if (active) setLoadingCa(false);
      }
    }

    loadDates();
    return () => {
      active = false;
    };
  }, []);

  // 2. Load briefs for the selected date from Firestore
  useEffect(() => {
    if (!selectedDate) return;
    let active = true;

    async function loadEdition() {
      setLoadingCa(true);
      try {
        const snap = await getDoc(doc(db, "daily_ca", selectedDate));
        if (active && snap.exists()) {
          setItems(snap.data().items || []);
        }
      } catch (err) {
        console.error(`Failed to load edition ${selectedDate}:`, err);
      } finally {
        if (active) setLoadingCa(false);
      }
    }

    loadEdition();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  useEffect(() => {
    localStorage.setItem("exam_pulse_mistakes", JSON.stringify(mistakeVault));
  }, [mistakeVault]);

  const recordMistake = (briefTitle) => {
    setMistakeVault((prev) =>
      prev.includes(briefTitle) ? prev : [...prev, briefTitle]
    );
  };

  const filteredItems = items.filter((item) => {
    const examMatch =
      selectedExam === "All" || (item.exam_tags || []).includes(selectedExam);
    const catMatch =
      selectedCategory === "All" || item.category === selectedCategory;
    return examMatch && catMatch;
  });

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
    setMistakeVault,
    onRecordMistake: recordMistake,
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/test-series" element={<TestSeriesPage {...sharedProps} />} />
          <Route path="/current-affairs" element={<CurrentAffairsPage {...sharedProps} />} />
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
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}