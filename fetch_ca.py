from datetime import datetime

from pipeline.ai_enricher import enrich_top_items_with_gemini
from pipeline.config import (
    AI_ENRICH_TOP_N,
    IST,
    RSS_FEEDS,
    TARGET_DAILY_ITEMS,
)
from pipeline.processor import build_deterministic_digest
from pipeline.scraper import fetch_raw_entries
from pipeline.storage import load_historical_context, persist_all_outputs


def run() -> None:
    today_ist = datetime.now(IST).strftime("%Y-%m-%d")
    historical_titles, historical_urls, existing_today = load_historical_context(
        today_ist, lookback_days=30
    )

    raw = fetch_raw_entries(limit_per_feed=15)
    print(f"Fetched {len(raw)} raw entries across {len(RSS_FEEDS)} feeds.")

    items = build_deterministic_digest(
        raw,
        target_count=TARGET_DAILY_ITEMS,
        edition_date=today_ist,
        historical_titles=historical_titles,
        historical_urls=historical_urls,
        existing_today_items=existing_today,
    )
    print(f"Total unique items for {today_ist}: {len(items)}")
    persist_all_outputs(today_ist, items)

    if enrich_top_items_with_gemini(items, top_n=AI_ENRICH_TOP_N):
        persist_all_outputs(today_ist, items)


if __name__ == "__main__":
    run()