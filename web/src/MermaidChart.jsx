import { useEffect, useId, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "neutral",
  securityLevel: "loose",
  flowchart: { useMaxWidth: true, htmlLabels: true },
});

export default function MermaidChart({ chart, code }) {
  const raw = (chart || code || "").trim();
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const uniqueId = useId().replace(/:/g, "");

  useEffect(() => {
    if (!raw) return;
    let active = true;

    // Strip markdown code fences if Gemini included them
    const cleaned = raw
      .replace(/^```(?:mermaid)?\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    async function renderChart() {
      try {
        const { svg: renderedSvg } = await mermaid.render(
          `mermaid-${uniqueId}`,
          cleaned
        );
        if (active) {
          setSvg(renderedSvg);
          setError("");
        }
      } catch (err) {
        console.error("Mermaid render error:", err, cleaned);
        if (active) {
          setError("Flowchart could not be rendered.");
          setSvg("");
        }
      }
    }

    renderChart();
    return () => {
      active = false;
    };
  }, [raw, uniqueId]);

  if (error) {
    return (
      <pre style={{ fontSize: "0.8rem", opacity: 0.7, overflowX: "auto" }}>
        {raw}
      </pre>
    );
  }

  return (
    <div
      style={{ overflowX: "auto", padding: "0.5rem 0" }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}