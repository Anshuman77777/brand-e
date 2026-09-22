from __future__ import annotations

import os
from typing import Optional

from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")

_client: Optional[Client] = None


def get_supabase_client() -> Client:
    """Return the cached Supabase client for public-key database access."""
    global _client

    if _client is None:
        if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
            raise RuntimeError(
                "SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set"
            )
        _client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

    return _client