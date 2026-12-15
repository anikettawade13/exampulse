import { useEffect, useId, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "neutral",
  securityLevel: "strict",
  suppressErrorRendering: true,
  flowchart: { useMaxWidth: true, htmlLabels: false },
});

function sanitizeMermaid(raw) {
  return raw
    .replace(/^```(?:mermaid)?\s*/i, "")
    .replace(/```$/i, "")
    .replace(/\\n/g, "\n")
    .replace(/<\/?(?:div|p|span)[^>]*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/^(flowchart|graph)\s+(LR|RL|TD|TB|BT)[ \t]+(?=\S)/im, "$1 $2\n  ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export default function MermaidChart({ chart, code }) {
  const raw = (chart || code || "").trim();
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);
  const uniqueId = useId().replace(/:/g, "");

  useEffect(() => {
    if (!raw) return;
    let active = true;
    const renderId = `mermaid-${uniqueId}`;
    const cleaned = sanitizeMermaid(raw);

    async function renderChart() {
      try {
        await mermaid.parse(cleaned);
        const { svg: renderedSvg } = await mermaid.render(renderId, cleaned);
        if (active) {
          setSvg(renderedSvg);
          setFailed(false);
        }
      } catch (err) {
        console.warn("Skipped invalid Mermaid diagram:", err);
        document.getElementById(`d${renderId}`)?.remove();
        if (active) {
          setSvg("");
          setFailed(true);
        }
      }
    }

    renderChart();
    return () => {
      active = false;
      document.getElementById(`d${renderId}`)?.remove();
    };
  }, [raw, uniqueId]);

  if (failed || !svg) {
    return null;
  }

  return (
    <div
      className="overflow-x-auto py-2"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}