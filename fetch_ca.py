import calendar
import json
import os
import re
import shutil
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List, Optional

import feedparser
import firebase_admin
import requests
from firebase_admin import credentials, firestore
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field

RSS_FEEDS = [
    ("PIB India", "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3"),
    ("RBI Press Releases", "https://rbi.org.in/pressreleases_rss.xml"),
    ("RBI Notifications", "https://rbi.org.in/notifications_rss.xml"),
    ("SEBI Press Releases", "https://www.sebi.gov.in/sebirss.xml"),
    ("The Hindu National", "https://www.thehindu.com/news/national/feeder/default.rss"),
    ("The Hindu Economy", "https://www.thehindu.com/business/Economy/feeder/default.rss"),
]

OUTPUT_JSON = Path("daily_ca.json")
WEB_DATA_JSON = Path("web/public/data/daily_ca.json")
SERVICE_ACCOUNT_PATH = Path("serviceAccountKey.json")
IST = timezone(timedelta(hours=5, minutes=30))

GEMINI_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
]
RETRYABLE_STATUS_CODES = {429, 500, 503, 504}


class MCQItem(BaseModel):
    question: str
    options: List[str] = Field(min_length=4, max_length=4)
    answer: str
    explanation: str


class CurrentAffairItem(BaseModel):
    source_id: int = Field(description="Exact integer id of the matching raw feed item")
    title: str
    category: str
    source: str
    published_date: str = ""
    source_url: str = ""
    exam_tags: List[str]
    core_fact: str
    key_figures: List[str] = Field(default_factory=list)
    why_it_matters: str
    mermaid_flow: str
    static_gk_dna: List[str] = Field(default_factory=list)
    mcqs: List[MCQItem] = Field(default_factory=list)
    image: Optional[str] = None
    image_caption: Optional[str] = None


class DailyDigest(BaseModel):
    items: List[CurrentAffairItem] = Field(default_factory=list)


def format_rss_date(entry) -> str:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        dt = datetime.fromtimestamp(calendar.timegm(parsed), tz=timezone.utc).astimezone(IST)
        return dt.strftime("%d %b %Y")
    raw_pub = (entry.get("published") or entry.get("updated") or "").strip()
    if raw_pub:
        return raw_pub
    return datetime.now(IST).strftime("%d %b %Y")


def extract_image_from_entry(entry) -> Optional[str]:
    for attr in ("media_content", "media_thumbnail"):
        media_list = entry.get(attr)
        if isinstance(media_list, list):
            for media in media_list:
                url = media.get("url")
                if url and url.startswith(("http://", "https://")):
                    return url

    enclosures = entry.get("enclosures")
    if isinstance(enclosures, list):
        for enc in enclosures:
            url = enc.get("href") or enc.get("url")
            mime = (enc.get("type") or "").lower()
            if (
                url
                and url.startswith(("http://", "https://"))
                and ("image" in mime or re.search(r"\.(jpg|jpeg|png|webp)(\?|$)", url, re.I))
            ):
                return url

    html_blob = " ".join(
        part
        for part in [
            entry.get("summary", ""),
            entry.get("description", ""),
            " ".join(
                c.get("value", "")
                for c in entry.get("content", [])
                if isinstance(c, dict)
            ),
        ]
        if isinstance(part, str)
    )
    match = re.search(
        r'<img[^>]+src=["\'](https?://[^"\']+)["\']', html_blob, re.IGNORECASE
    )
    return match.group(1) if match else None


def fetch_raw_entries(limit_per_feed: int = 8) -> list[dict]:
    collected = []
    entry_id = 1
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/128.0.0.0 Safari/537.36"
        ),
        "Accept": "application/rss+xml, application/xml, text/xml, */*;q=0.8",
    }

    for source_name, url in RSS_FEEDS:
        try:
            resp = requests.get(url, headers=headers, timeout=15, allow_redirects=True)
            parsed = feedparser.parse(resp.content)
            print(f"[INFO] {source_name}: status={resp.status_code}, entries={len(parsed.entries)}")
            if getattr(parsed, "bozo", False) and not parsed.entries:
                print(
                    f"[WARN] Feed error on {source_name} (status={resp.status_code}): "
                    f"{parsed.bozo_exception}"
                )
                continue

            for entry in parsed.entries[:limit_per_feed]:
                img_url = extract_image_from_entry(entry)
                title = (entry.get("title") or "").strip()
                summary = re.sub(r"<[^>]+>", " ", entry.get("summary") or "")
                summary = re.sub(r"\s+", " ", summary).strip()
                if title:
                    collected.append(
                        {
                            "id": entry_id,
                            "source": source_name,
                            "title": title,
                            "published_date": format_rss_date(entry),
                            "summary": summary[:1200],
                            "link": (entry.get("link") or "").strip(),
                            "image": img_url,
                        }
                    )
                    entry_id += 1
        except Exception as exc:
            print(f"[WARN] Failed to parse {source_name}: {exc}")
    return collected


def enforce_source_metadata(raw_entries: list[dict], digest: dict) -> dict:
    raw_by_id = {e["id"]: e for e in raw_entries if "id" in e}
    raw_by_title = {
        e["title"].strip().lower(): e
        for e in raw_entries
        if e.get("title")
    }
    today_label = datetime.now(IST).strftime("%d %b %Y")

    for item in digest.get("items", []):
        matched = raw_by_id.get(item.get("source_id")) or raw_by_title.get(
            (item.get("title") or "").strip().lower()
        )
        if matched:
            if matched.get("link"):
                item["source_url"] = matched["link"]
            if matched.get("published_date"):
                item["published_date"] = matched["published_date"]
            if matched.get("image"):
                item["image"] = matched["image"]

        if not (item.get("source_url") or "").startswith(("http://", "https://")):
            item["source_url"] = ""

        if not item.get("published_date"):
            item["published_date"] = today_label

        if item.get("image") and not item.get("image_caption"):
            item["image_caption"] = (
                f"{item.get('source', 'Official Feed')} · {item.get('category', 'Current Affairs')}"
            )

        item.pop("source_id", None)

    return digest


def process_with_gemini(raw_entries: list[dict]) -> dict:
    if not raw_entries:
        return {"items": []}

    api_key = os.environ.get("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key) if api_key else genai.Client()

    prompt = f"""
You are an editorial analyst creating high-yield current affairs briefs for Indian competitive exam
aspirants (Banking/RBI, UPSC, SSC, State PSC).

Allowed categories (use exact strings):
- "National & International News"
- "Polity, Governance & Schemes"
- "Science, Tech & Defence"
- "Environment & Social Issues"
- "Sports, Awards & People"

Allowed exam_tags (subset of):
- "Banking/RBI"
- "UPSC"
- "SSC"
- "State PSC"

Rules:
1. Select and summarize 10 to 15 distinct, high-yield exam items from the raw feed items into crisp, zero-fluff exam points. Skip duplicate stories or routine administrative tenders.
2. Always set `source_id` to the exact integer `id` of the matching raw feed item so its original URL, publication date, and image stay accurately linked.
3. `key_figures` must contain exact numbers, percentages, dates, act years, or limits present in `core_fact` so Recall Blur can mask them accurately.
4. `mermaid_flow` MUST start with `flowchart LR` on the first line, followed by newline-separated steps using short alphanumeric IDs and double-quoted labels, for example:
flowchart LR
  N1["Regulatory Action"] --> N2["Policy Mechanism"] --> N3["Market Effect"] --> N4["Exam Takeaway"]
Do NOT use `->`, do NOT omit spaces after `flowchart LR`, and do NOT use lowercase `end` as a node ID.
5. `static_gk_dna` should list 3-5 concise static GK points (acts, headquarters, schemes, bodies). Never guess outdated officeholders; if unsure of a current officeholder, omit or state the statutory act/HQ instead.
6. Preserve `image`, `published_date`, and `source_url` (from `link`) from the input entry when present, and set `image_caption` to a short neutral caption.
7. Provide 1 to 2 clear 4-option MCQs per brief with `answer` matching one `options` string verbatim.

Raw feed items:
{json.dumps(raw_entries, ensure_ascii=False, indent=2)}
"""

    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=DailyDigest,
        temperature=0.2,
    )

    last_error = None
    for model_name in GEMINI_MODELS:
        for attempt in range(1, 3):
            try:
                print(f"[INFO] Calling {model_name} (attempt {attempt}/2)...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                if response.parsed:
                    data = response.parsed.model_dump()
                elif response.text:
                    data = json.loads(response.text)
                else:
                    raise ValueError("Empty response received from Gemini.")

                print(f"[INFO] Successfully generated digest with {model_name}")
                return enforce_source_metadata(raw_entries, data)
            except errors.APIError as exc:
                last_error = exc
                code = getattr(exc, "code", None)
                print(f"[WARN] {model_name} failed (status={code}): {exc}")

                if code in RETRYABLE_STATUS_CODES and attempt < 2:
                    wait_seconds = 20
                    print(f"[INFO] Waiting {wait_seconds}s before retrying {model_name}...")
                    time.sleep(wait_seconds)
                    continue

                if code in RETRYABLE_STATUS_CODES or code == 404:
                    print(f"[INFO] Switching from {model_name} to next fallback model...")
                    break

                raise

    raise RuntimeError("All Gemini fallback models failed to generate digest.") from last_error


def upload_to_firestore(date_str: str, items: list[dict]) -> None:
    if not items:
        print("[WARN] No items to upload to Firestore.")
        return

    cred = None
    env_sa = os.environ.get("FIREBASE_SERVICE_ACCOUNT")
    if env_sa:
        cred = credentials.Certificate(json.loads(env_sa))
    elif SERVICE_ACCOUNT_PATH.exists():
        cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
    else:
        print("[INFO] Skipping Firestore upload (no serviceAccountKey.json or FIREBASE_SERVICE_ACCOUNT found).")
        return

    if not firebase_admin._apps:
        firebase_admin.initialize_app(cred)

    db = firestore.client()
    doc_ref = db.collection("daily_ca").document(date_str)
    doc_ref.set(
        {
            "date": date_str,
            "updated_at": datetime.now(IST).isoformat(),
            "count": len(items),
            "items": items,
        },
        merge=True,
    )
    print(f"Uploaded {len(items)} items to Firestore -> daily_ca/{date_str}")


def sync_to_web(source_file: Path, target_file: Path) -> None:
    target_file.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source_file, target_file)
    print(f"Synced {source_file} -> {target_file}")


if __name__ == "__main__":
    today_ist = datetime.now(IST).strftime("%Y-%m-%d")
    raw = fetch_raw_entries(limit_per_feed=12)
    print(f"Fetched {len(raw)} raw entries across {len(RSS_FEEDS)} feeds.")
    digest = process_with_gemini(raw)
    items = digest.get("items", [])

    payload = {"date": today_ist, "items": items}
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(items)} exam items to {OUTPUT_JSON}")

    sync_to_web(OUTPUT_JSON, WEB_DATA_JSON)
    upload_to_firestore(today_ist, items)