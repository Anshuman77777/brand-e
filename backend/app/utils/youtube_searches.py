from __future__ import annotations

import asyncio
import os
from typing import Any, Dict, List

from app.core.supabase import get_supabase_client

SCHEDULER_INTERVAL_SECONDS = float(
    os.getenv("YOUTUBE_SEARCH_SCHEDULER_INTERVAL_SECONDS", "30")
)


def fetch_youtube_searches() -> List[Dict[str, Any]]:
    """Fetch all rows currently available in the youtube_searches table."""
    result = (
        get_supabase_client()
        .table("youtube_searches")
        .select("id, user_id, keywords, short_urls, metadata, created_at, updated_at")
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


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