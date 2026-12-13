import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export function normalizeNewsTitle(title = "") {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeNewsUrl(url = "") {
  try {
    const u = new URL(url.trim());
    return `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

/**
 * Removes duplicate news items across multiple days or inside a monthly PDF
 * while preserving newest-first order.
 */
export function deduplicateNewsItems(items = []) {
  const seenUrls = new Set();
  const seenTitles = new Set();
  const unique = [];

  for (const item of items) {
    if (!item || !item.title) continue;
    const normUrl = normalizeNewsUrl(item.source_url);
    const normTitle = normalizeNewsTitle(item.title);

    if (normUrl && seenUrls.has(normUrl)) continue;
    if (normTitle && seenTitles.has(normTitle)) continue;

    if (normUrl) seenUrls.add(normUrl);
    if (normTitle) seenTitles.add(normTitle);
    unique.push(item);
  }

  return unique;
}

/**
 * Loads recent daily_ca editions from Firestore (sorted newest date first),
 * stamps each item with `edition_date` (YYYY-MM-DD), and deduplicates across all days.
 */
export async function loadAllUniqueNews(fallbackItems = [], maxDays = 30) {
  try {
    const snap = await getDocs(collection(db, "daily_ca"));

    const sortedDocs = [...snap.docs]
      .sort((a, b) => b.id.localeCompare(a.id))
      .slice(0, maxDays);

    const combined = [];
    const availableDates = [];

    for (const docSnap of sortedDocs) {
      const editionDate = docSnap.id;
      availableDates.push(editionDate);
      const data = docSnap.data() || {};
      const dayItems = Array.isArray(data.items) ? data.items : [];
      for (const item of dayItems) {
        combined.push({
          ...item,
          edition_date: item.edition_date || editionDate,
        });
      }
    }

    if (combined.length > 0) {
      return {
        items: deduplicateNewsItems(combined),
        availableDates,
      };
    }
  } catch (err) {
    console.warn("Firestore daily_ca read failed, falling back to local JSON:", err);
  }

  return {
    items: deduplicateNewsItems(fallbackItems),
    availableDates: [
      ...new Set(
        fallbackItems.map((i) => i.edition_date || i.published_date).filter(Boolean)
      ),
    ],
  };
}

/**
 * When selectedDate is "All" (or empty), returns ALL unique news across days.
 * When a specific date is selected, returns ONLY news matching that exact date.
 */
export function filterItemsByDate(items = [], selectedDate = "All") {
  if (!selectedDate || selectedDate === "All") {
    return items;
  }

  return items.filter(
    (item) =>
      item.edition_date === selectedDate || item.published_date === selectedDate
  );
}
