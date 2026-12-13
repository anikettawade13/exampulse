import calendar
import html
import re
from datetime import datetime, timezone
from typing import Optional

import feedparser
import requests

from pipeline.config import HTTP_HEADERS, IST, MAX_FULLTEXT_FETCHES, RSS_FEEDS

try:
    import trafilatura
except ImportError:
    trafilatura = None


def clean_html(raw_text: str) -> str:
    text = html.unescape(raw_text or "")
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def format_rss_date(entry) -> str:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        dt = datetime.fromtimestamp(calendar.timegm(parsed), tz=timezone.utc).astimezone(IST)
        return dt.strftime("%d %b %Y")
    raw_pub = (entry.get("published") or entry.get("updated") or "").strip()
    return raw_pub if raw_pub else datetime.now(IST).strftime("%d %b %Y")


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


def fetch_raw_entries(limit_per_feed: int = 15) -> list[dict]:
    collected = []
    for source_name, url in RSS_FEEDS:
        try:
            resp = requests.get(url, headers=HTTP_HEADERS, timeout=15, allow_redirects=True)
            parsed = feedparser.parse(resp.content)
            print(f"[INFO] {source_name}: status={resp.status_code}, entries={len(parsed.entries)}")
            if getattr(parsed, "bozo", False) and not parsed.entries:
                print(f"[WARN] Feed error on {source_name}: {parsed.bozo_exception}")
                continue

            for entry in parsed.entries[:limit_per_feed]:
                title = clean_html(entry.get("title") or "")
                summary = clean_html(entry.get("summary") or entry.get("description") or "")
                if not title:
                    continue
                collected.append(
                    {
                        "source": source_name,
                        "title": title,
                        "published_date": format_rss_date(entry),
                        "summary": summary[:2000],
                        "link": (entry.get("link") or "").strip(),
                        "image": extract_image_from_entry(entry),
                    }
                )
        except Exception as exc:
            print(f"[WARN] Failed to parse {source_name}: {exc}")
    return collected


def enrich_short_summaries_with_trafilatura(
    entries: list[dict], max_fetches: int = MAX_FULLTEXT_FETCHES
) -> None:
    """Fetch full article paragraphs for short RSS teasers using trafilatura."""
    if trafilatura is None:
        return

    fetched = 0
    for entry in entries:
        if fetched >= max_fetches:
            break
        if len(entry.get("summary", "")) >= 240:
            continue
        url = entry.get("link", "")
        if not url.startswith(("http://", "https://")):
            continue

        try:
            resp = requests.get(url, headers=HTTP_HEADERS, timeout=8, allow_redirects=True)
            if resp.status_code == 200 and resp.text:
                extracted = trafilatura.extract(
                    resp.text,
                    url=url,
                    fast=True,
                    include_comments=False,
                )
                if extracted and len(extracted.strip()) > len(entry["summary"]):
                    entry["summary"] = re.sub(r"\s+", " ", extracted).strip()[:2200]
            fetched += 1
        except Exception:
            fetched += 1    