import json
import os
import re
import shutil
from datetime import datetime
from urllib.parse import urlsplit, urlunsplit

import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore_v1.field_path import FieldPath

from pipeline.config import IST, OUTPUT_JSON, SERVICE_ACCOUNT_PATH, WEB_DATA_JSON


def normalize_title(title: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", (title or "").lower()).strip()


def normalize_url(url: str) -> str:
    raw = (url or "").strip()
    if not raw.startswith(("http://", "https://")):
        return ""
    parts = urlsplit(raw)
    clean_path = parts.path.rstrip("/")
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), clean_path, "", ""))


def _get_firestore_client():
    cred = None
    env_sa = os.environ.get("FIREBASE_SERVICE_ACCOUNT")
    if env_sa:
        cred = credentials.Certificate(json.loads(env_sa))
    elif SERVICE_ACCOUNT_PATH.exists():
        cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
    else:
        return None

    if not firebase_admin._apps:
        firebase_admin.initialize_app(cred)
    return firestore.client()


def load_historical_context(
    today_str: str, lookback_days: int = 30
) -> tuple[list[str], set[str], list[dict]]:
    """
    Returns:
      - historical_titles: normalized titles from previous dates
      - historical_urls: normalized source_urls from previous dates
      - existing_today_items: items already saved today (so same-day reruns append cleanly)
    """
    historical_titles: list[str] = []
    historical_urls: set[str] = set()
    existing_today_items: list[dict] = []

    db = _get_firestore_client()
    if db is not None:
        try:
            docs = (
                db.collection("daily_ca")
                .order_by(FieldPath.document_id(), direction=firestore.Query.DESCENDING)
                .limit(lookback_days)
                .stream()
            )
            for doc in docs:
                data = doc.to_dict() or {}
                items = data.get("items") or []
                if doc.id == today_str:
                    existing_today_items = list(items)
                    continue
                for item in items:
                    t = normalize_title(item.get("title", ""))
                    u = normalize_url(item.get("source_url", ""))
                    if t:
                        historical_titles.append(t)
                    if u:
                        historical_urls.add(u)
            print(
                f"[INFO] Loaded {len(historical_titles)} prior titles & "
                f"{len(existing_today_items)} existing today items from Firestore."
            )
            return historical_titles, historical_urls, existing_today_items
        except Exception as exc:
            print(f"[WARN] Could not read Firestore history, falling back to local JSON: {exc}")

    # Local JSON fallback when offline
    for path in (OUTPUT_JSON, WEB_DATA_JSON):
        if path.exists():
            try:
                with open(path, "r", encoding="utf-8") as f:
                    payload = json.load(f)
                saved_date = payload.get("date", "")
                items = payload.get("items") or []
                if saved_date == today_str:
                    existing_today_items = list(items)
                else:
                    for item in items:
                        t = normalize_title(item.get("title", ""))
                        u = normalize_url(item.get("source_url", ""))
                        if t:
                            historical_titles.append(t)
                        if u:
                            historical_urls.add(u)
                break
            except Exception:
                pass

    return historical_titles, historical_urls, existing_today_items


def persist_all_outputs(date_str: str, items: list[dict]) -> None:
    payload = {"date": date_str, "items": items}
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(items)} exam items to {OUTPUT_JSON}")

    WEB_DATA_JSON.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(OUTPUT_JSON, WEB_DATA_JSON)
    print(f"Synced {OUTPUT_JSON} -> {WEB_DATA_JSON}")

    if not items:
        return

    db = _get_firestore_client()
    if db is None:
        print(
            "[INFO] Skipping Firestore upload (no serviceAccountKey.json or FIREBASE_SERVICE_ACCOUNT found)."
        )
        return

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