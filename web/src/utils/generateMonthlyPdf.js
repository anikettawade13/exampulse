import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { jsPDF } from "jspdf";
import { db } from "../firebase";
import { normalizeNewsTitle, normalizeNewsUrl } from "./caFeedUtils";

function cleanPdfText(value) {
  if (!value) return "";
  return String(value)
    .replace(/₹/g, "Rs. ")
    .replace(/[•·]/g, "|")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return "Monthly Edition";
  const [year, month] = monthKey.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, 1));
  return dt.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatEditionHeading(dateStr) {
  const parts = (dateStr || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return dt
    .toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
    .toUpperCase();
}

function groupItemsByEditionDate(items = [], monthKey = "", fallbackDate = "") {
  const grouped = new Map();

  for (const item of items) {
    if (!item) continue;
    const rawDate = item.edition_date || fallbackDate || `${monthKey}-01`;
    if (monthKey && /^\d{4}-\d{2}/.test(rawDate) && !rawDate.startsWith(monthKey)) {
      continue;
    }
    if (!grouped.has(rawDate)) {
      grouped.set(rawDate, []);
    }
    grouped.get(rawDate).push(item);
  }

  return Array.from(grouped.entries())
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, dayItems]) => ({ date, items: dayItems }));
}

export async function downloadMonthlyCurrentAffairsPdf({
  monthKey,
  selectedExam = "All",
  fallbackDate = "",
  fallbackItems = [],
}) {
  const startDate = `${monthKey}-01`;
  const endDate = `${monthKey}-31`;
  let editions = [];

  try {
    const q = query(
      collection(db, "daily_ca"),
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "asc")
    );
    const snap = await getDocs(q);
    editions = snap.docs.map((d) => ({
      date: d.id,
      items: d.data().items || [],
    }));
  } catch (err) {
    console.warn("Firestore monthly fetch failed, using loaded items:", err);
  }

  if (editions.length === 0 && fallbackItems.length > 0) {
    editions = groupItemsByEditionDate(fallbackItems, monthKey, fallbackDate);
  }

  // Filter by exam tag and deduplicate across all days in the month (keeping earliest date)
  const seenUrls = new Set();
  const seenTitles = new Set();

  editions = editions
    .map((ed) => {
      const examFiltered =
        selectedExam === "All"
          ? ed.items
          : ed.items.filter((item) =>
              (item.exam_tags || []).includes(selectedExam)
            );

      const uniqueDayItems = [];
      for (const item of examFiltered) {
        if (!item || !item.title) continue;
        const normUrl = normalizeNewsUrl(item.source_url);
        const normTitle = normalizeNewsTitle(item.title);

        if (normUrl && seenUrls.has(normUrl)) continue;
        if (normTitle && seenTitles.has(normTitle)) continue;

        if (normUrl) seenUrls.add(normUrl);
        if (normTitle) seenTitles.add(normTitle);
        uniqueDayItems.push(item);
      }

      return {
        date: ed.date,
        items: uniqueDayItems,
      };
    })
    .filter((ed) => ed.items.length > 0);

  if (editions.length === 0) {
    throw new Error(
      `No current affairs briefs found for ${formatMonthLabel(monthKey)}.`
    );
  }

  const totalBriefs = editions.reduce((sum, ed) => sum + ed.items.length, 0);
  const monthLabel = formatMonthLabel(monthKey);

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Masthead Header
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.setTextColor(24, 24, 27);
  doc.text("THE EXAM PULSE", pageWidth / 2, y, { align: "center" });
  y += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(82, 82, 91);
  doc.text(
    cleanPdfText(
      `MONTHLY CURRENT AFFAIRS COMPENDIUM | ${monthLabel.toUpperCase()} | ${
        selectedExam === "All" ? "ALL EXAMS" : selectedExam.toUpperCase()
      } (${totalBriefs} UNIQUE BRIEFS)`
    ),
    pageWidth / 2,
    y,
    { align: "center" }
  );
  y += 4;

  doc.setDrawColor(24, 24, 27);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);
  y += 1.2;
  doc.setLineWidth(0.2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  let briefCounter = 1;

  for (const edition of editions) {
    ensureSpace(16);

    // Date Banner
    doc.setFillColor(244, 241, 234);
    doc.rect(margin, y - 4.5, maxWidth, 7.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(24, 24, 27);
    doc.text(
      `EDITION: ${formatEditionHeading(edition.date)} (${edition.items.length} Briefs)`,
      margin + 2.5,
      y + 0.5
    );
    y += 8;

    for (const item of edition.items) {
      ensureSpace(28);

      // Headline
      doc.setFont("times", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      const titleLines = doc.splitTextToSize(
        cleanPdfText(`${briefCounter}. ${item.title}`),
        maxWidth
      );
      doc.text(titleLines, margin, y);
      y += titleLines.length * 5.2 + 1;

      // Meta line (Category, Source, Date, Tags)
      const metaParts = [
        item.category,
        item.source ? `Source: ${item.source}` : "",
        item.published_date || "",
        item.exam_tags?.length ? `Exams: ${item.exam_tags.join(", ")}` : "",
      ].filter(Boolean);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      const metaLines = doc.splitTextToSize(
        cleanPdfText(metaParts.join("  |  ")),
        maxWidth
      );
      doc.text(metaLines, margin, y);
      y += metaLines.length * 3.8 + 2;

      // Core Fact
      if (item.core_fact) {
        ensureSpace(12);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(31, 41, 55);
        const coreLines = doc.splitTextToSize(
          cleanPdfText(`Core Fact: ${item.core_fact}`),
          maxWidth
        );
        doc.text(coreLines, margin, y);
        y += coreLines.length * 4.4 + 2;
      }

      // Why It Matters
      if (item.why_it_matters) {
        ensureSpace(12);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(55, 65, 81);
        const whyLines = doc.splitTextToSize(
          cleanPdfText(`Why It Matters: ${item.why_it_matters}`),
          maxWidth
        );
        doc.text(whyLines, margin, y);
        y += whyLines.length * 4.4 + 2;
      }

      // Static GK DNA
      if (Array.isArray(item.static_gk_dna) && item.static_gk_dna.length > 0) {
        ensureSpace(10);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.8);
        doc.setTextColor(24, 24, 27);
        doc.text("Static GK DNA:", margin, y);
        y += 4.2;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.setTextColor(55, 65, 81);
        for (const point of item.static_gk_dna) {
          const gkLines = doc.splitTextToSize(
            cleanPdfText(`- ${point}`),
            maxWidth - 4
          );
          ensureSpace(gkLines.length * 4 + 1);
          doc.text(gkLines, margin + 3, y);
          y += gkLines.length * 4 + 0.8;
        }
        y += 1.5;
      }

      // Divider between briefs
      doc.setDrawColor(214, 211, 209);
      doc.setLineWidth(0.2);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
      briefCounter += 1;
    }
  }

  // Add Page Footer to every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(113, 113, 122);
    doc.text(
      cleanPdfText(`The Exam Pulse - ${monthLabel} Monthly Current Affairs`),
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
      align: "right",
    });
  }

  const safeExamSuffix =
    selectedExam === "All"
      ? ""
      : `-${selectedExam.replace(/[^a-zA-Z0-9]+/g, "-")}`;
  doc.save(`ExamPulse-${monthKey}${safeExamSuffix}.pdf`);
}