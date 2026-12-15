import json
import os
import re
import time
from typing import List

from pipeline.config import AI_ENRICH_TOP_N, GEMINI_MODELS, RETRYABLE_STATUS_CODES

try:
    from google import genai
    from google.genai import errors as genai_errors
    from google.genai import types as genai_types
    from pydantic import BaseModel, Field

    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

if HAS_GENAI:

    class EnrichedMCQ(BaseModel):
        question: str
        options: List[str] = Field(min_length=4, max_length=4)
        answer: str
        explanation: str

    class EnrichedBrief(BaseModel):
        item_index: int
        why_it_matters: str
        mermaid_flow: str
        static_gk_dna: List[str] = Field(default_factory=list)
        mcqs: List[EnrichedMCQ] = Field(default_factory=list)

    class EnrichmentBatch(BaseModel):
        enrichments: List[EnrichedBrief] = Field(default_factory=list)


def _sanitize_mermaid_flow(raw_flow: str) -> str:
    text = (raw_flow or "").strip()
    if not text:
        return ""
    text = re.sub(r"^```(?:mermaid)?\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"```$", "", text).strip()
    text = text.replace("\\n", "\n")
    text = re.sub(r"</?(?:div|p|span)[^>]*>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<br\s*/?>", " ", text, flags=re.IGNORECASE)
    text = re.sub(
        r"^(flowchart|graph)\s+(LR|RL|TD|TB|BT)[ \t]+(?=\S)",
        r"\1 \2\n  ",
        text,
        flags=re.IGNORECASE | re.MULTILINE,
    )
    text = re.sub(r"\n{2,}", "\n", text).strip()
    if not re.match(
        r"^(?:flowchart|graph)\s+(?:LR|RL|TD|TB|BT)\b", text, flags=re.IGNORECASE
    ):
        return ""
    if "-->" not in text and "---" not in text:
        return ""
    return text


def enrich_top_items_with_gemini(
    items: list[dict], top_n: int = AI_ENRICH_TOP_N
) -> bool:
    """Optional non-blocking AI enrichment for top briefs. Never fails the pipeline."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not HAS_GENAI or not api_key or not items:
        print("[INFO] Skipping optional AI enrichment (no GEMINI_API_KEY or SDK).")
        return False

    subset = [
        {
            "item_index": idx,
            "title": item["title"],
            "source": item["source"],
            "category": item["category"],
            "core_fact": item["core_fact"],
        }
        for idx, item in enumerate(items[:top_n])
    ]

    prompt = f"""
You are an editorial analyst for Indian competitive exams (Banking/RBI, UPSC, SSC, State PSC).
Enrich each brief below using its exact `item_index`:
1. `why_it_matters`: 2 concise sentences on exam significance.
2. `mermaid_flow`: Plain Mermaid syntax ONLY (no HTML tags like <div> or <br>). Start with `flowchart LR` on line 1, followed by newline-separated steps with short alphanumeric IDs and double-quoted labels, e.g.:
flowchart LR
  N1["Action"] --> N2["Mechanism"] --> N3["Impact"]
3. `static_gk_dna`: 3-4 verified static GK points (acts, headquarters, schemes). Do not guess current officeholders.
4. `mcqs`: 1 to 2 exam-style 4-option MCQs where `answer` matches one `options` string verbatim.

Briefs:
{json.dumps(subset, ensure_ascii=False, indent=2)}
"""

    config = genai_types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=EnrichmentBatch,
        temperature=0.2,
    )

    try:
        with genai.Client(api_key=api_key) as client:
            for model_name in GEMINI_MODELS:
                for attempt in range(1, 3):
                    try:
                        print(
                            f"[INFO] Optional AI enrichment via {model_name} (attempt {attempt}/2)..."
                        )
                        response = client.models.generate_content(
                            model=model_name,
                            contents=prompt,
                            config=config,
                        )
                        if response.parsed:
                            batch = response.parsed.model_dump()
                        elif response.text:
                            batch = json.loads(response.text)
                        else:
                            raise ValueError("Empty AI enrichment response.")

                        updated_count = 0
                        for enriched in batch.get("enrichments", []):
                            idx = enriched.get("item_index")
                            if isinstance(idx, int) and 0 <= idx < len(items):
                                if enriched.get("why_it_matters"):
                                    items[idx]["why_it_matters"] = enriched[
                                        "why_it_matters"
                                    ]
                                clean_flow = _sanitize_mermaid_flow(
                                    enriched.get("mermaid_flow") or ""
                                )
                                if clean_flow:
                                    items[idx]["mermaid_flow"] = clean_flow
                                if enriched.get("static_gk_dna"):
                                    items[idx]["static_gk_dna"] = enriched[
                                        "static_gk_dna"
                                    ]
                                valid_mcqs = [
                                    m
                                    for m in enriched.get("mcqs", [])
                                    if len(m.get("options", [])) == 4
                                    and m.get("answer") in m.get("options", [])
                                ]
                                if valid_mcqs:
                                    items[idx]["mcqs"] = valid_mcqs
                                updated_count += 1

                        print(
                            f"[INFO] AI enriched {updated_count} top briefs using {model_name}."
                        )
                        return updated_count > 0
                    except genai_errors.APIError as exc:
                        code = getattr(exc, "code", None)
                        print(
                            f"[WARN] Optional AI call on {model_name} failed (status={code}): {exc}"
                        )
                        if code in RETRYABLE_STATUS_CODES and attempt < 2:
                            time.sleep(15)
                            continue
                        break
    except Exception as exc:
        print(f"[WARN] Optional AI enrichment skipped due to error: {exc}")

    print("[INFO] Continuing with deterministic briefs only (no failure).")
    return False