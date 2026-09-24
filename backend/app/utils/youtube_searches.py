from __future__ import annotations

import asyncio
import os
from typing import Any, Dict, List

from yt_dlp import YoutubeDL

from app.core.supabase import get_supabase_client

SCHEDULER_INTERVAL_SECONDS = float(
    os.getenv("YOUTUBE_SEARCH_SCHEDULER_INTERVAL_SECONDS", "600")
)
MAX_SHORTS = 10


def _short_urls_for_keywords(keywords: List[str]) -> List[str]:
    """Return up to ten unique YouTube Shorts URLs for the given keywords."""
    short_urls: List[str] = []
    seen_ids = set()
    search_terms = [str(keyword).strip() for keyword in keywords if str(keyword).strip()]
    if not search_terms:
        return short_urls

    videos_per_keyword = MAX_SHORTS // len(search_terms)
    remainder = MAX_SHORTS % len(search_terms)
    options = {
        "extract_flat": True,
        "quiet": True,
        "skip_download": True,
        "no_warnings": True,
    }

    with YoutubeDL(options) as ydl:
        for index, search_term in enumerate(search_terms):
            limit = videos_per_keyword + (1 if index < remainder else 0)
            keyword_urls: List[str] = []
            result = ydl.extract_info(
                f"ytsearch10:{search_term} shorts",
                download=False,
            ) or {}
            for entry in result.get("entries") or []:
                video_id = entry.get("id")
                if not video_id or video_id in seen_ids:
                    continue

                seen_ids.add(video_id)
                keyword_urls.append(f"https://www.youtube.com/shorts/{video_id}")
                if len(keyword_urls) == limit:
                    break

            short_urls.extend(keyword_urls)

    return short_urls


def fetch_youtube_searches() -> List[Dict[str, Any]]:
    """Refresh and return Shorts URLs for every saved keyword row."""
    supabase = get_supabase_client()
    result = (
        supabase
        .table("youtube_searches")
        .select("id, user_id, keywords, short_urls, metadata, created_at, updated_at")
        .order("created_at", desc=True)
        .execute()
    )
    rows = result.data or []

    for row in rows:
        row_id = row.get("id")
        keywords = row.get("keywords") or []
        if not row_id:
            continue

        try:
            short_urls = _short_urls_for_keywords(keywords)
            supabase.table("youtube_searches").update(
                {"short_urls": short_urls}
            ).eq("id", row_id).execute()
            row["short_urls"] = short_urls
        except Exception as exc:
            print(f"[youtube_searches] refresh failed for {row_id}: {exc}")

    return rows


async def run_youtube_search_scheduler() -> None:
    """Fetch youtube searches periodically until the application shuts down."""
    print("[youtube_search_scheduler] started")

    while True:
        try:
            rows = await asyncio.to_thread(fetch_youtube_searches)
            print(f"[youtube_search_scheduler] fetched {len(rows)} row(s)")
        except Exception as exc:
            print(f"[youtube_search_scheduler] fetch failed: {exc}")

        await asyncio.sleep(SCHEDULER_INTERVAL_SECONDS)