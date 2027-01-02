import { useState } from "react";
import {
  ArrowRight,
  Brain,
  Calculator,
  Cpu,
  Landmark,
  Languages,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import TopicWorkspace from "../data/study/TopicWorkspace";

const STUDY_TRACKS = [
  {
    id: "quant",
    title: "Quantitative Aptitude & DI",
    shortLabel: "Quant & DI",
    icon: Calculator,
    examTags: ["SEBI", "RBI", "IBPS", "SSC"],
    description:
      "Formulas, 30-second shortcuts, and unlimited randomized exam drills.",
    topics: [
      {
        id: "percentages",
        title: "Percentages",
        examWeight: "2–4 direct Qs + backbone of DI & Profit/Loss",
        mdPath: "quant/percentages.md",
        generatorId: "percentages",
      },
      {
        id: "ratios",
        title: "Ratio & Proportion",
        examWeight: "2–3 direct Qs + Mixtures, Ages & Partnerships",
        mdPath: "quant/ratios.md",
        generatorId: "ratios",
      },
      { id: "profit-loss", title: "Profit, Loss & Discount" },
      { id: "time-work", title: "Time & Work" },
      { id: "number-series", title: "Number Series & Simplification" },
      { id: "data-interpretation", title: "Data Interpretation" },
    ],
  },
  {
    id: "reasoning",
    title: "Logical Reasoning",
    shortLabel: "Reasoning",
    icon: Brain,
    examTags: ["SEBI", "IBPS", "NIC", "SSC"],
    description:
      "Rule sheets and exam-pattern drills for puzzles, logic, and deductions.",
    topics: [
      { id: "syllogisms", title: "Syllogisms" },
      { id: "inequalities", title: "Coded Inequalities" },
      { id: "blood-relations", title: "Blood Relations" },
      { id: "directions", title: "Direction Sense" },
      { id: "seating", title: "Seating Arrangement & Puzzles" },
    ],
  },
  {
    id: "english",
    title: "English Language",
    shortLabel: "English",
    icon: Languages,
    examTags: ["SEBI", "IBPS", "UPSC", "SSC"],
    description:
      "Concise grammar rules, error spotting drills, and daily vocabulary.",
    topics: [
      { id: "grammar-rules", title: "Core Grammar & Error Spotting" },
      { id: "cloze-test", title: "Cloze Test & Fillers" },
      { id: "para-jumbles", title: "Para Jumbles" },
      { id: "daily-vocab", title: "Vocabulary & Idioms" },
    ],
  },
  {
    id: "static-gk",
    title: "Static GK & Financial Awareness",
    shortLabel: "Static GK",
    icon: Landmark,
    examTags: ["RBI", "SEBI", "Banking", "UPSC"],
    description:
      "Concise reference tables and active-recall MCQ decks without clutter.",
    topics: [
      {
        id: "regulators",
        title: "Financial Regulators (RBI, SEBI, IRDAI)",
        examWeight: "2–4 Qs in Banking, SEBI & RBI General Awareness",
        mdPath: "static-gk/regulators.md",
        quizPath: "static-gk/regulators.quiz.json",
      },
      { id: "banking-terms", title: "Banking & Monetary Policy Terms" },
      { id: "intl-orgs", title: "National & International Organizations" },
      { id: "polity-articles", title: "Key Constitutional Articles & Bodies" },
    ],
  },
  {
    id: "it-core",
    title: "Computer & IT Core",
    shortLabel: "IT Core",
    icon: Cpu,
    examTags: ["SEBI IT", "IBPS SO", "NIC", "LIC AAO"],
    description:
      "High-yield CS notes and dry-run MCQs tailored for IT Officer exams.",
    topics: [
      { id: "dbms-sql", title: "DBMS, Normalization & SQL" },
      { id: "networks", title: "Computer Networks (OSI, TCP/IP)" },
      { id: "dsa", title: "Data Structures & Algorithms" },
      { id: "oop", title: "Object-Oriented Programming" },
    ],
  },
];

export default function StudyPage({ onRecordMistake, mistakeVault = [] }) {
  const [activeTrackId, setActiveTrackId] = useState(null);
  const [activeTopicId, setActiveTopicId] = useState(null);

  const activeTrack =
    STUDY_TRACKS.find((track) => track.id === activeTrackId) || null;
  const activeTopic =
    activeTrack?.topics.find((t) => t.id === activeTopicId) || null;

  const openTrack = (track) => {
    setActiveTrackId(track.id);
    const firstLive = track.topics.find((t) => Boolean(t.mdPath));
    setActiveTopicId(firstLive ? firstLive.id : null);
  };

  return (
    <MainLayout bgClass="bg-white">
      {activeTrack ? (
        <TopicWorkspace
          track={activeTrack}
          topic={activeTopic}
          onSelectTopic={(topicId) => setActiveTopicId(topicId)}
          onBackToHub={() => {
            setActiveTrackId(null);
            setActiveTopicId(null);
          }}
          onRecordMistake={onRecordMistake}
        />
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <header className="border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  DhiKosh Tutorials &amp; Practice
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
                  Study Hub
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  Pick a subject to read concise chapter notes and practice
                  exam-pattern questions.
                </p>
              </div>

              {mistakeVault.length > 0 && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Mistake Vault: {mistakeVault.length} Saved
                </span>
              )}
            </div>
          </header>

          <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STUDY_TRACKS.map((track) => {
              const Icon = track.icon;
              const liveCount = track.topics.filter((t) => t.mdPath).length;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => openTrack(track)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-all hover:border-emerald-600 hover:shadow-md cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {liveCount > 0
                          ? `${liveCount}/${track.topics.length} Live`
                          : `${track.topics.length} Chapters`}
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                      {track.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {track.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {track.examTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </section>
        </div>
      )}
    </MainLayout>
  );
}
