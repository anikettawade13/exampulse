import hashlib
import json
import random
import re
from difflib import SequenceMatcher
from typing import Optional
from urllib.parse import urlsplit, urlunsplit

from pipeline.config import (
    CATEGORY_RULES,
    EXCLUDE_KEYWORDS,
    HIGH_YIELD_KEYWORDS,
    MAX_FULLTEXT_FETCHES,
    STATIC_GK_PATH,
    TARGET_DAILY_ITEMS,
)
from pipeline.scraper import enrich_short_summaries_with_trafilatura


def load_static_gk_bank() -> list[dict]:
    if not STATIC_GK_PATH.exists():
        return []
    try:
        with open(STATIC_GK_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception as exc:
        print(f"[WARN] Failed to load static_gk.json: {exc}")
        return []


def score_relevance(entry: dict) -> int:
    blob = f"{entry['title']} {entry['summary']}".lower()
    if any(bad in blob for bad in EXCLUDE_KEYWORDS):
        return -10

    score = 0
    if entry["source"] in (
        "PIB India",
        "RBI Press Releases",
        "RBI Notifications",
        "SEBI Press Releases",
    ):
        score += 4

    for kw in HIGH_YIELD_KEYWORDS:
        if kw in blob:
            score += 2

    if len(entry["summary"]) >= 100:
        score += 1
    return score


def is_duplicate(title: str, seen_titles: list[str], threshold: float = 0.72) -> bool:
    norm = re.sub(r"[^a-z0-9\s]", "", title.lower()).strip()
    for existing in seen_titles:
        if SequenceMatcher(None, norm, existing).ratio() >= threshold:
            return True
    seen_titles.append(norm)
    return False


def classify_category_and_tags(entry: dict) -> tuple[str, list[str]]:
    source = entry["source"]
    blob = f"{entry['title']} {entry['summary']}".lower()

    best_category = "National & International News"
    best_hits = 0

    for cat, keywords in CATEGORY_RULES.items():
        hits = sum(1 for kw in keywords if kw in blob)
        if hits > best_hits:
            best_hits = hits
            best_category = cat

    if best_hits == 0 and ("RBI" in source or "SEBI" in source or "Economy" in source):
        best_category = "Polity, Governance & Schemes"

    tags = []
    if (
        "RBI" in source
        or "SEBI" in source
        or "Economy" in source
        or any(
            k in blob
            for k in (
                "rbi",
                "sebi",
                "bank",
                "repo",
                "inflation",
                "gdp",
                "nabard",
                "upi",
                "finance",
            )
        )
    ):
        tags.append("Banking/RBI")

    if best_category in (
        "Polity, Governance & Schemes",
        "Environment & Social Issues",
        "National & International News",
    ):
        tags.append("UPSC")

    if best_category in (
        "Sports, Awards & People",
        "Science, Tech & Defence",
        "National & International News",
    ):
        tags.append("SSC")

    if "PIB" in source or best_category in (
        "Polity, Governance & Schemes",
        "Environment & Social Issues",
    ):
        tags.append("State PSC")

    if not tags:
        tags = ["UPSC", "SSC"]

    return best_category, list(dict.fromkeys(tags))[:3]


def split_sentences(text: str) -> list[str]:
    if not text:
        return []
    raw_sentences = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'])", text.strip())
    return [s.strip() for s in raw_sentences if len(s.strip()) >= 25]


def extract_facts_and_context(
    entry: dict, category: str, exam_tags: list[str]
) -> tuple[str, str]:
    sentences = split_sentences(entry["summary"])
    if not sentences:
        core = f"{entry['title']} (reported via {entry['source']})."
        why = f"Relevant for {', '.join(exam_tags)} under {category} current affairs."
        return core, why

    scored = []
    for idx, sent in enumerate(sentences):
        low = sent.lower()
        kw_score = sum(2 for kw in HIGH_YIELD_KEYWORDS if kw in low)
        num_bonus = 2 if re.search(r"\d", sent) else 0
        pos_bonus = 3 if idx == 0 else (1 if idx == 1 else 0)
        scored.append((kw_score + num_bonus + pos_bonus, idx, sent))

    scored.sort(key=lambda x: (-x[0], x[1]))
    top_indices = sorted(item[1] for item in scored[:2])
    core_fact = " ".join(sentences[i] for i in top_indices)

    remaining = [sentences[i] for i in range(len(sentences)) if i not in top_indices]
    if remaining:
        why_it_matters = " ".join(remaining[:2])
    else:
        why_it_matters = (
            f"Key official update from {entry['source']} mapped to {category}; "
            f"important for {', '.join(exam_tags)} objective and descriptive sections."
        )

    return core_fact, why_it_matters


def extract_key_figures(core_fact: str) -> list[str]:
    patterns = [
        r"(?:Rs\.?|₹|USD|\$)\s?[\d,]+(?:\.\d+)?(?:\s?(?:crore|lakh|billion|million|trillion))?",
        r"\b\d+(?:\.\d+)?%",
        r"\b\d+(?:\.\d+)?\s?(?:bps|basis points)\b",
        r"\b(?:19|20)\d{2}(?:-\d{2,4})?\b",
        r"\b\d+(?:st|nd|rd|th)\b",
        r"\b\d+(?:\.\d+)?\s?(?:km|mw|gw|million|billion|crore|lakh)\b",
    ]
    found = []
    for pat in patterns:
        for match in re.findall(pat, core_fact, flags=re.IGNORECASE):
            cleaned = match.strip()
            if cleaned and cleaned in core_fact and cleaned not in found:
                found.append(cleaned)
    return found[:6]


def get_static_gk_dna(
    entry: dict, category: str, gk_bank: Optional[list[dict]] = None
) -> list[str]:
    bank = gk_bank if gk_bank is not None else load_static_gk_bank()
    blob = f"{entry['title']} {entry['summary']}".lower()
    points = []
    for item in bank:
        triggers = item.get("triggers", [])
        facts = item.get("facts", [])
        if any(t in blob for t in triggers):
            points.extend(facts)
        if len(points) >= 4:
            break

    if not points:
        points = [
            f"Primary Official Source: {entry['source']} ({entry['published_date']}).",
            f"Syllabus Domain: {category}.",
            "Verify exact nodal ministry, statutory act, and headquarters when revising static linkages.",
        ]
    return list(dict.fromkeys(points))[:4]


def build_deterministic_mcq(
    title: str,
    source: str,
    category: str,
    core_fact: str,
    key_figures: list[str],
    static_gk: list[str],
) -> list[dict]:
    seed = int(hashlib.sha256(title.encode("utf-8")).hexdigest()[:8], 16)
    rng = random.Random(seed)

    numeric_candidates = [fig for fig in key_figures if re.search(r"\d", fig)]
    if numeric_candidates:
        target = numeric_candidates[0]
        masked_sentence = core_fact.replace(target, "______", 1)
        num_match = re.search(r"\d+(?:\.\d+)?", target)
        if num_match:
            raw_num = num_match.group(0)
            is_year = bool(re.fullmatch(r"(?:19|20)\d{2}", raw_num))
            distractors = set()
            offsets = [-2, -1, 1, 2, 3, -3] if is_year else [-10, -5, 5, 10, 15, 20]
            for off in offsets:
                if "." in raw_num:
                    val = round(max(0.1, float(raw_num) + off * 0.25), 2)
                    cand = target.replace(raw_num, f"{val:g}", 1)
                else:
                    val = max(1, int(raw_num) + off)
                    cand = target.replace(raw_num, str(val), 1)
                if cand != target:
                    distractors.add(cand)
                if len(distractors) == 3:
                    break

            if len(distractors) == 3:
                options = [target, *list(distractors)]
                rng.shuffle(options)
                return [
                    {
                        "question": f'Fill in the blank based on recent current affairs: "{masked_sentence}"',
                        "options": options,
                        "answer": target,
                        "explanation": f"Official brief ({source}): {core_fact}",
                    }
                ]

    all_categories = list(CATEGORY_RULES.keys())
    other_cats = [c for c in all_categories if c != category]
    rng.shuffle(other_cats)
    options = [category, *other_cats[:3]]
    rng.shuffle(options)
    return [
        {
            "question": f'Which exam syllabus category best corresponds to the recent update: "{title}"?',
            "options": options,
            "answer": category,
            "explanation": f"{static_gk[0]} ({source})",
        }
    ]


def _normalize_title(title: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", (title or "").lower()).strip()


def _normalize_url(url: str) -> str:
    raw = (url or "").strip()
    if not raw.startswith(("http://", "https://")):
        return ""
    parts = urlsplit(raw)
    clean_path = parts.path.rstrip("/")
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), clean_path, "", ""))


def build_deterministic_digest(
    raw_entries: list[dict],
    target_count: int = TARGET_DAILY_ITEMS,
    edition_date: str = "",
    historical_titles: Optional[list[str]] = None,
    historical_urls: Optional[set[str]] = None,
    existing_today_items: Optional[list[dict]] = None,
) -> list[dict]:
    seen_titles: list[str] = list(historical_titles or [])
    seen_urls: set[str] = set(historical_urls or set())
    items: list[dict] = list(existing_today_items or [])

    for existing in items:
        t = _normalize_title(existing.get("title", ""))
        u = _normalize_url(existing.get("source_url", ""))
        if t:
            seen_titles.append(t)
        if u:
            seen_urls.add(u)

    scored_entries = []
    for entry in raw_entries:
        rel = score_relevance(entry)
        if rel >= 0:
            scored_entries.append((rel, entry))

    scored_entries.sort(key=lambda x: -x[0])

    selected = []
    remaining_slots = max(0, target_count - len(items))
    for _, entry in scored_entries:
        if len(selected) >= remaining_slots:
            break
        norm_url = _normalize_url(entry.get("link", ""))
        if norm_url and norm_url in seen_urls:
            continue
        if is_duplicate(entry["title"], seen_titles):
            continue
        if norm_url:
            seen_urls.add(norm_url)
        selected.append(entry)

    enrich_short_summaries_with_trafilatura(selected, max_fetches=MAX_FULLTEXT_FETCHES)
    gk_bank = load_static_gk_bank()

    new_items = []
    for entry in selected:
        category, exam_tags = classify_category_and_tags(entry)
        core_fact, why_it_matters = extract_facts_and_context(entry, category, exam_tags)
        key_figures = extract_key_figures(core_fact)
        static_gk_dna = get_static_gk_dna(entry, category, gk_bank=gk_bank)
        mcqs = build_deterministic_mcq(
            title=entry["title"],
            source=entry["source"],
            category=category,
            core_fact=core_fact,
            key_figures=key_figures,
            static_gk=static_gk_dna,
        )

        img_url = entry.get("image")
        new_items.append(
            {
                "title": entry["title"],
                "category": category,
                "source": entry["source"],
                "edition_date": edition_date,
                "published_date": entry["published_date"],
                "source_url": entry["link"]
                if entry["link"].startswith(("http://", "https://"))
                else "",
                "exam_tags": exam_tags,
                "core_fact": core_fact,
                "key_figures": key_figures,
                "why_it_matters": why_it_matters,
                "mermaid_flow": "",
                "static_gk_dna": static_gk_dna,
                "mcqs": mcqs,
                "image": img_url,
                "image_caption": f"{entry['source']} · {category}" if img_url else None,
            }
        )

    return new_items + items