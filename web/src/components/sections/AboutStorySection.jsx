import { CheckCircle2 } from "lucide-react";
import { TEAM_MEMBERS } from "../../data/platformData";

export default function AboutStorySection() {
  return (
    <>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Our Editorial Charter
              </span>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Built to Replace Cluttered Prep Portals with Focused Study.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600">
                Aspirants preparing for IT Officer, regulatory, banking, and civil
                service exams often lose hours filtering repetitive news feeds and
                outdated test banks. ExamPulse pairs a clean CBT exam preparation
                workspace with a dedicated newspaper-style broadsheet exclusively
                for Current Affairs.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Every brief is ingested automatically from primary official sources
                (PIB India, RBI, SEBI, and The Hindu), deduplicated across days,
                tagged by exam syllabus, and connected straight to active-recall
                MCQs and your cloud-synced Mistake Vault.
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-6 sm:p-8 lg:col-span-5">
              <h2 className="text-lg font-bold text-slate-900">
                Three Non-Negotiable Principles
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <span>
                    <strong className="text-slate-900">Primary-Source Accuracy:</strong>{" "}
                    Direct citations and links from government and regulatory bulletins.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <span>
                    <strong className="text-slate-900">Active Recall First:</strong>{" "}
                    Built-in Recall Blur, inline MCQs, and Mistake Vault spaced re-testing.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <span>
                    <strong className="text-slate-900">Zero-AI Fragility:</strong>{" "}
                    Deterministic hybrid ingestion guarantees daily updates without outages.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            The Desk
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            How ExamPulse Operates
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.name}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
                  {member.role}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {member.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {member.focus}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
