import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  XCircle,
} from "lucide-react";
import MermaidChart from "../../MermaidChart";
import { escapeRegExp, formatShortDate } from "../../utils/gazetteHelpers";

export function GazetteCrest() {
  return (
    <svg
      className="h-10 w-14 shrink-0 sm:h-14 sm:w-20"
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M60 10V18M45 14L49 21M75 14L71 21M34 24L41 28M86 24L79 28"
        stroke="#18181b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M44 33C44 24.16 51.16 17 60 17C68.84 17 76 24.16 76 33" stroke="#18181b" strokeWidth="1.8" />
      <path d="M42 33H78V51C78 62.5 60 71 60 71C60 71 42 62.5 42 51V33Z" stroke="#18181b" strokeWidth="2" fill="rgba(24,24,27,0.03)" />
      <path d="M48 44C52 42.5 56.5 43.2 60 45.5C63.5 43.2 68 42.5 72 44V55C68 53.5 63.5 54.2 60 56.5C56.5 54.2 52 53.5 48 55V44Z" stroke="#18181b" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="60" y1="45.5" x2="60" y2="56.5" stroke="#18181b" strokeWidth="1.4" />
      <rect x="24" y="34" width="10" height="32" rx="1" stroke="#18181b" strokeWidth="1.6" />
      <path d="M21 34H37M21 66H37M27.5 37V63M30.5 37V63" stroke="#18181b" strokeWidth="1.4" />
      <rect x="86" y="34" width="10" height="32" rx="1" stroke="#18181b" strokeWidth="1.6" />
      <path d="M83 34H99M83 66H99M89.5 37V63M92.5 37V63" stroke="#18181b" strokeWidth="1.4" />
      <path d="M16 74H104M26 79H94" stroke="#18181b" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function InlineBriefQuiz({ mcqs = [], briefTitle, onRecordMistake }) {
  const [open, setOpen] = useState(false);
  const [pickedMap, setPickedMap] = useState({});

  if (!Array.isArray(mcqs) || mcqs.length === 0) return null;

  const handleChoose = (qIdx, opt, answer) => {
    if (pickedMap[qIdx] !== undefined) return;
    setPickedMap((prev) => ({ ...prev, [qIdx]: opt }));
    if (opt !== answer && onRecordMistake) onRecordMistake(briefTitle);
  };

  return (
    <div className="mt-3.5 border-t border-zinc-900/15 pt-2.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-900 hover:underline cursor-pointer"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        <span>
          {open
            ? "Hide Quick Drill MCQ"
            : `Test Yourself (${mcqs.length} Quick ${mcqs.length === 1 ? "MCQ" : "MCQs"})`}
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {mcqs.map((mcq, qIdx) => {
            const picked = pickedMap[qIdx];
            const answered = picked !== undefined;
            return (
              <div key={qIdx} className="border border-zinc-900/20 bg-[#f2ecde] p-3">
                <p className="font-editorial text-sm font-semibold text-zinc-900">
                  Q{qIdx + 1}. {mcq.question}
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(mcq.options || []).map((opt) => {
                    let cls =
                      "border-zinc-900/30 bg-[#fcfaf4] text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec]";
                    if (answered) {
                      if (opt === mcq.answer) cls = "border-emerald-700 bg-emerald-100 text-emerald-950 font-semibold";
                      else if (opt === picked) cls = "border-rose-700 bg-rose-100 text-rose-950";
                      else cls = "border-stone-300 bg-[#f7f4ec] text-zinc-500";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleChoose(qIdx, opt, mcq.answer)}
                        className={`border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div className="mt-2.5 flex items-start gap-2 border-t border-zinc-900/15 pt-2 text-xs text-zinc-800">
                    {picked === mcq.answer ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                    )}
                    <span>
                      <strong>
                        {picked === mcq.answer
                          ? "Correct!"
                          : `Saved to Mistake Vault · Answer: ${mcq.answer}`}
                      </strong>
                      {mcq.explanation ? ` — ${mcq.explanation}` : ""}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function NewspaperStory({
  item,
  itemKey,
  isLead = false,
  activeDate,
  blurMode,
  revealedKeys,
  onToggleReveal,
  onRecordMistake,
}) {
  const renderCoreFact = (text, keyFigures = []) => {
    if (!text) return null;
    if (!blurMode || !keyFigures?.length) return text;

    const sorted = [...keyFigures].filter(Boolean).sort((a, b) => b.length - a.length);
    if (!sorted.length) return text;

    const pattern = new RegExp(`(${sorted.map(escapeRegExp).join("|")})`, "gi");
    return text.split(pattern).map((part, idx) => {
      const isFig = sorted.some((f) => f.toLowerCase() === part.toLowerCase());
      if (!isFig) return <span key={idx}>{part}</span>;
      const revealKey = `${itemKey}-${idx}`;
      const revealed = Boolean(revealedKeys[revealKey]);
      return (
        <span
          key={idx}
          onClick={() => onToggleReveal(revealKey)}
          title={revealed ? "Click to blur" : "Click to reveal figure"}
          className={`inline-block cursor-pointer select-none rounded px-1.5 py-0.5 transition-all ${
            revealed ? "bg-emerald-200/70 blur-none" : "bg-zinc-900/15 blur-[5px] hover:bg-zinc-900/25"
          }`}
        >
          {part}
        </span>
      );
    });
  };

  return (
    <article className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900/20 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
        <span className="text-zinc-950">
          {isLead ? `FRONT PAGE LEAD · ${item.category}` : item.category}
        </span>
        <span className="font-semibold text-zinc-600">
          {item.source} • {formatShortDate(item._releaseDate || activeDate)}
        </span>
      </div>

      <h2
        className={`font-gazette mt-2.5 font-bold leading-[1.15] tracking-tight text-zinc-950 ${
          isLead ? "text-3xl sm:text-4xl lg:text-[40px]" : "text-xl sm:text-2xl"
        }`}
      >
        {item.title}
      </h2>

      {item.exam_tags?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {item.exam_tags.map((tag) => (
            <span
              key={tag}
              className="border border-zinc-900/35 bg-[#f2ecde] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-900"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className={`mt-3.5 gap-6 ${isLead && item.image ? "grid grid-cols-1 lg:grid-cols-12" : "space-y-3.5"}`}>
        {item.image && (
          <figure className={isLead ? "lg:col-span-5" : ""}>
            <img
              src={item.image}
              alt={item.image_caption || item.title}
              loading="lazy"
              className={`w-full border border-zinc-900/25 object-cover grayscale-[20%] contrast-[1.03] ${
                isLead ? "max-h-72" : "max-h-60"
              }`}
            />
            {item.image_caption && (
              <figcaption className="mt-1.5 flex items-center gap-1.5 border-b border-zinc-900/15 pb-1 text-[11px] italic text-zinc-600">
                <ImageIcon className="h-3 w-3 shrink-0" />
                <span>{item.image_caption}</span>
              </figcaption>
            )}
          </figure>
        )}

        <div className={`space-y-3 ${isLead && item.image ? "lg:col-span-7" : ""}`}>
          <p
            className={`font-editorial text-justify leading-relaxed text-zinc-900 ${
              isLead
                ? "text-[15.5px] sm:text-base first-letter:float-left first-letter:mr-2 first-letter:font-gazette first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-zinc-950"
                : "text-[14.5px] sm:text-[15px]"
            }`}
          >
            {!isLead && (
              <strong className="font-sans text-[11px] uppercase tracking-wider text-zinc-950">
                Core Fact:{" "}
              </strong>
            )}
            {renderCoreFact(item.core_fact, item.key_figures)}
          </p>

          {item.why_it_matters && (
            <p className="font-editorial border-l-2 border-zinc-900 pl-3 text-[13.5px] leading-relaxed text-zinc-800">
              <strong className="font-sans text-[11px] uppercase tracking-wider text-zinc-950">
                Exam Significance:{" "}
              </strong>
              {item.why_it_matters}
            </p>
          )}
        </div>
      </div>

      {item.mermaid_flow && (
        <div className="mt-3.5 border-y border-zinc-900/20 bg-[#fcfaf4]/80 px-2.5 py-2.5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-700">
            Cause-to-Impact Flow
          </p>
          <MermaidChart chart={item.mermaid_flow} />
        </div>
      )}

      {item.static_gk_dna?.length > 0 && (
        <div className="mt-3.5 border border-zinc-900/25 bg-[#f2ecde]/75 p-3">
          <p className="border-b border-zinc-900/15 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-950">
            Static GK DNA
          </p>
          <ul className="font-editorial mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-800 sm:text-[13px]">
            {item.static_gk_dna.map((point, pIdx) => (
              <li key={pIdx}>{point}</li>
            ))}
          </ul>
        </div>
      )}

      <InlineBriefQuiz mcqs={item.mcqs} briefTitle={item.title} onRecordMistake={onRecordMistake} />

      {item.source_url && (
        <div className="mt-3.5 flex justify-end">
          <a
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-zinc-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-900 hover:bg-zinc-900 hover:text-[#f7f4ec] transition-colors"
          >
            <span>Read Official Source</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </article>
  );
}
