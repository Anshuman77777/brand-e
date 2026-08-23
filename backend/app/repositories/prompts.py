from __future__ import annotations

import os
from dataclasses import dataclass

from supabase import Client, create_client


@dataclass(frozen=True)
class UserPrompts:
    system_prompt: str
    notify_prompt: str
    about_me: str


_client: Client | None = None


def _get_client() -> Client:
    global _client

    if _client is None:
        supabase_url = os.getenv("SUPABASE_URL")
        supabase_key = (
            os.getenv("SUPABASE_SERVICE_ROLE_KEY")
            or os.getenv("SUPABASE_PUBLISHABLE_KEY")
        )
        if not supabase_url or not supabase_key:
            raise RuntimeError(
                "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or "
                "SUPABASE_PUBLISHABLE_KEY are required to access prompts."
            )
        _client = create_client(supabase_url, supabase_key)

    return _client


def get_by_user_id(user_id: str) -> UserPrompts | None:
    response = (
        _get_client()
        .table("prompts")
        .select("system_prompt, notify_prompt, about_me")
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )
    row = response.data[0] if response.data else None
    if not row:
        return None

    return UserPrompts(
        system_prompt=str(row.get("system_prompt") or ""),
        notify_prompt=str(row.get("notify_prompt") or ""),
        about_me=str(row.get("about_me") or ""),
    )