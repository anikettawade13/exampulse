import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Search,
  X,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import NewspaperStory, { GazetteCrest } from "../components/gazette/NewspaperStory";
import {
  CATEGORY_OPTIONS,
  EXAM_OPTIONS,
  formatBroadsheetDate,
  formatShortDate,
  getReleaseDateKey,
  getTodayIstDate,
} from "../utils/gazetteHelpers";
import {
  downloadMonthlyCurrentAffairsPdf,
  formatMonthLabel,
} from "../utils/generateMonthlyPdf";

export default function CurrentAffairsPage({
  items = [],
  filteredItems = [],
  selectedDate = "All",
  setSelectedDate,
  loadingCa = false,
  selectedExam = "All",
  setSelectedExam,
  selectedCategory = "All",
  setSelectedCategory,
  onRecordMistake,
}) {
  const todayIst = useMemo(() => getTodayIstDate(), []);
  const [activeDate, setActiveDate] = useState(todayIst);
  const [dateInput, setDateInput] = useState(todayIst);
  const [blurMode, setBlurMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (selectedDate !== "All" && setSelectedDate) setSelectedDate("All");
  }, [selectedDate, setSelectedDate]);

  const rawPool = items.length > 0 ? items : filteredItems;

  const { briefsByReleaseDate, releaseDatesDesc } = useMemo(() => {
    const map = new Map();
    const seen = new Set();

    for (const item of rawPool) {
      const releaseKey = getReleaseDateKey(item);
      if (!releaseKey) continue;
      const dedupKey = `${releaseKey}|${(item.source_url || item.title || "").trim().toLowerCase()}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      if (!map.has(releaseKey)) map.set(releaseKey, []);
      map.get(releaseKey).push({ ...item, _releaseDate: releaseKey });
    }

    for (const [key, list] of map.entries()) {
      list.sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)));
      map.set(key, list);
    }

    return {
      briefsByReleaseDate: map,
      releaseDatesDesc: Array.from(map.keys()).sort((a, b) => b.localeCompare(a)),
    };
  }, [rawPool]);

  const latestReleaseDate = releaseDatesDesc[0] || todayIst;
  const dayBriefs = useMemo(
    () => briefsByReleaseDate.get(activeDate) || [],
    [briefsByReleaseDate, activeDate]
  );

  const visibleBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dayBriefs.filter((item) => {
      const okExam =
        selectedExam === "All" ||
        item.exam_tags?.some((t) => t.toLowerCase() === selectedExam.toLowerCase());
      const okCat = selectedCategory === "All" || item.category === selectedCategory;
      const okQ =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.core_fact || "").toLowerCase().includes(q) ||
        (item.source || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      return okExam && okCat && okQ;
    });
  }, [dayBriefs, selectedExam, selectedCategory, searchQuery]);

  const prevDate = useMemo(
    () => releaseDatesDesc.find((d) => d < activeDate) || null,
    [releaseDatesDesc, activeDate]
  );
  const nextDate = useMemo(() => {
    const newer = releaseDatesDesc.filter((d) => d > activeDate);
    return newer.length ? newer[newer.length - 1] : null;
  }, [releaseDatesDesc, activeDate]);

  const jumpToDate = (dateStr) => {
    if (!dateStr) return;
    setActiveDate(dateStr);
    setDateInput(dateStr);
    setRevealedKeys({});
  };

  const activeMonth = /^\d{4}-\d{2}/.test(activeDate)
    ? activeDate.slice(0, 7)
    : todayIst.slice(0, 7);

  const handleDownloadMonthlyPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadMonthlyCurrentAffairsPdf({
        monthKey: activeMonth,
        selectedExam,
        fallbackDate: activeDate,
        fallbackItems: rawPool,
      });
    } catch (err) {
      console.error("Monthly PDF export failed:", err);
      alert(err.message || "Could not generate the monthly PDF right now.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const toggleReveal = (key) =>
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  const leadStory = visibleBriefs[0] || null;
  const remainingStories = visibleBriefs.slice(1);

  return (
    <MainLayout bgClass="gazette-paper">
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="border-x border-y-2 border-zinc-900/25 bg-[#f9f6ee] px-4 py-5 shadow-sm sm:px-8 sm:py-7">
          {/* Masthead */}
          <header className="mb-5">
            <div className="grid grid-cols-1 items-center gap-3 border-b border-zinc-900/30 pb-4 md:grid-cols-12">
              <div className="hidden border border-zinc-900/35 bg-[#f2ecde]/70 px-2.5 py-2 text-center md:col-span-3 md:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-900">
                  OFFICIAL RSS GAZETTE
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-zinc-600">
                  PIB • RBI • SEBI • THE HINDU
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-center sm:gap-4 md:col-span-6">
                <span className="font-gazette text-3xl font-bold tracking-[0.06em] text-zinc-950 sm:text-5xl">
                  THE
                </span>
                <GazetteCrest />
                <span className="font-gazette text-3xl font-bold tracking-[0.05em] text-zinc-950 sm:text-5xl">
                  DHIKOSH
                </span>
              </div>
              <div className="hidden border border-zinc-900/35 bg-[#f2ecde]/70 px-2.5 py-2 text-center md:col-span-3 md:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-900">
                  ALL-INDIA EDITION
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-zinc-600">
                  ARRANGED BY RELEASE DATE
                </p>
              </div>
            </div>

            {/* Dateline & Day-Wise Search Controls */}
            <div className="mt-1 border-y-2 border-zinc-900 py-0.5">
              <div className="flex flex-col justify-between gap-3 border-y border-zinc-900/35 px-1 py-2.5 xl:flex-row xl:items-center">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.08em] text-zinc-950">
                  <span>{formatBroadsheetDate(activeDate)}</span>
                  {activeDate === todayIst && (
                    <span className="border border-zinc-900 bg-zinc-900 px-1.5 py-0.5 text-[10px] tracking-widest text-[#f7f4ec]">
                      TODAY
                    </span>
                  )}
                  <span className="opacity-35">|</span>
                  <span className="font-semibold text-zinc-600">
                    {visibleBriefs.length}{" "}
                    {visibleBriefs.length === 1 ? "BRIEF" : "BRIEFS"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      jumpToDate(dateInput);
                    }}
                    className="inline-flex items-center border border-zinc-900 bg-[#fcfaf4]"
                  >
                    <label
                      htmlFor="edition-release-date"
                      className="pl-2.5 text-zinc-700"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                    </label>
                    <input
                      id="edition-release-date"
                      type="date"
                      value={dateInput}
                      max={todayIst}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="bg-transparent px-2 py-1.5 text-xs font-semibold text-zinc-950 focus:outline-none cursor-pointer"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 border-l border-zinc-900 bg-zinc-900 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#f7f4ec] hover:bg-zinc-800 cursor-pointer"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>Search Date</span>
                    </button>
                  </form>

                  <div className="inline-flex items-center border border-zinc-900/45 bg-[#fcfaf4]">
                    <button
                      type="button"
                      disabled={!prevDate}
                      onClick={() => prevDate && jumpToDate(prevDate)}
                      className="inline-flex items-center gap-0.5 px-2 py-1.5 text-xs font-bold text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToDate(todayIst)}
                      className={`border-x border-zinc-900/35 px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                        activeDate === todayIst
                          ? "bg-zinc-900 text-[#f7f4ec]"
                          : "text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec]"
                      }`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      disabled={!nextDate}
                      onClick={() => nextDate && jumpToDate(nextDate)}
                      className="inline-flex items-center gap-0.5 px-2 py-1.5 text-xs font-bold text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBlurMode((p) => !p);
                      setRevealedKeys({});
                    }}
                    className={`inline-flex items-center gap-1.5 border border-zinc-900 px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                      blurMode
                        ? "bg-zinc-900 text-[#f7f4ec]"
                        : "bg-[#fcfaf4] text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec]"
                    }`}
                  >
                    {blurMode ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{blurMode ? "Blur: ON" : "Recall Blur"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadMonthlyPdf}
                    disabled={downloadingPdf || loadingCa}
                    className="inline-flex items-center gap-1.5 border border-zinc-900 bg-zinc-900 px-2.5 py-1.5 text-xs font-bold text-[#f7f4ec] hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {downloadingPdf
                        ? "Preparing..."
                        : `${formatMonthLabel(activeMonth)} PDF`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Exam Tabs, Keyword Filter & Categories */}
          <section className="mb-6 space-y-3 border-b border-zinc-900/30 pb-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                {EXAM_OPTIONS.map((exam) => (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => setSelectedExam(exam)}
                    className={`shrink-0 border px-3 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                      selectedExam === exam
                        ? "border-zinc-900 bg-zinc-900 text-[#f7f4ec]"
                        : "border-zinc-900/30 bg-[#fcfaf4] text-zinc-800 hover:border-zinc-900"
                    }`}
                  >
                    {exam}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter within this day's paper..."
                  className="w-full border border-zinc-900/35 bg-[#fcfaf4] py-1.5 pl-8 pr-8 text-xs font-medium text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 border-b-2 px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    selectedCategory === cat
                      ? "border-zinc-900 font-bold text-zinc-950"
                      : "border-transparent text-zinc-600 hover:border-zinc-400 hover:text-zinc-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          {/* Broadsheet Content */}
          {loadingCa ? (
            <div className="py-16 text-center">
              <h2 className="font-gazette text-2xl font-bold text-zinc-900">
                Setting the Broadsheet Press...
              </h2>
              <p className="mt-2 font-editorial text-sm text-zinc-600">
                Arranging official briefs by release date.
              </p>
            </div>
          ) : visibleBriefs.length === 0 ? (
            <div className="border-y border-zinc-900/20 bg-[#fcfaf4] px-6 py-12 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">
                {formatBroadsheetDate(activeDate)}
              </p>
              <h2 className="font-gazette mt-2 text-2xl font-bold text-zinc-950">
                {dayBriefs.length === 0
                  ? activeDate === todayIst
                    ? "Today's Edition Is Not Published Yet"
                    : `No News Released on ${formatShortDate(activeDate)}`
                  : "No Briefs Match Your Active Filters"}
              </h2>
              <p className="mx-auto mt-2 max-w-lg font-editorial text-sm text-zinc-600">
                {dayBriefs.length === 0
                  ? "Search another release date above or jump directly to the latest published edition."
                  : "Reset your exam, category, or keyword filters to view all briefs from this date."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {dayBriefs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedExam("All");
                      setSelectedCategory("All");
                      setSearchQuery("");
                    }}
                    className="border border-zinc-900 bg-zinc-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#f7f4ec] hover:bg-zinc-800 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
                {latestReleaseDate && latestReleaseDate !== activeDate && (
                  <button
                    type="button"
                    onClick={() => jumpToDate(latestReleaseDate)}
                    className="border border-zinc-900 bg-zinc-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#f7f4ec] hover:bg-zinc-800 cursor-pointer"
                  >
                    Read Latest Edition ({formatShortDate(latestReleaseDate)})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div>
              {/* Full-Width Front-Page Lead Story */}
              {leadStory && (
                <section
                  className={
                    remainingStories.length > 0
                      ? "border-b-2 border-zinc-900 pb-6"
                      : ""
                  }
                >
                  <NewspaperStory
                    item={leadStory}
                    itemKey={`${leadStory._releaseDate}-${leadStory.title}-0`}
                    isLead
                    activeDate={activeDate}
                    blurMode={blurMode}
                    revealedKeys={revealedKeys}
                    onToggleReveal={toggleReveal}
                    onRecordMistake={onRecordMistake}
                  />
                </section>
              )}

              {/* Balanced 2-Column Ruled Newspaper Body */}
              {remainingStories.length > 0 && (
                <section className="mt-1 border-t border-zinc-900/35 pt-6">
                  <div
                    className={
                      remainingStories.length > 1
                        ? "columns-1 gap-10 lg:columns-2 lg:[column-rule:1px_solid_rgba(24,24,27,0.22)]"
                        : ""
                    }
                  >
                    {remainingStories.map((item, idx) => (
                      <div
                        key={`${item._releaseDate}-${item.title}-${idx + 1}`}
                        className="mb-7 inline-block w-full break-inside-avoid border-b border-zinc-900/25 pb-6"
                      >
                        <NewspaperStory
                          item={item}
                          itemKey={`${item._releaseDate}-${item.title}-${idx + 1}`}
                          activeDate={activeDate}
                          blurMode={blurMode}
                          revealedKeys={revealedKeys}
                          onToggleReveal={toggleReveal}
                          onRecordMistake={onRecordMistake}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <footer className="mt-6 border-t-2 border-zinc-900 pt-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
                End of {formatBroadsheetDate(activeDate)} Edition · DhiKosh Gazette
              </footer>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
