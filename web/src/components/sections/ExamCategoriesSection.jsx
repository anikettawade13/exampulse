import { Link } from "react-router-dom";
import { ArrowUpRight, Cpu, Landmark, Shield, Train } from "lucide-react";
import { EXAM_CATEGORIES } from "../../data/platformData";

const CATEGORY_ICONS = [Landmark, Train, Shield, Cpu];

export default function ExamCategoriesSection() {
  return (
    <section className="py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Exam Directories
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Popular Competitive Exam Streams
            </h2>
          </div>
          <Link
            to="/exams"
            className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-700"
          >
            <span>Explore 2026–2027 Directory</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_CATEGORIES.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            return (
              <article
                key={cat.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {cat.testCount} Tests
                    </span>
                  </div>

                  <span className="mt-4 block text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    {cat.tag}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {cat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {cat.examsList}
                  </p>
                </div>

                <Link
                  to="/exams"
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 group-hover:text-indigo-700"
                >
                  <span>View Syllabus &amp; Dates</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
