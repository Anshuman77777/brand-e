from __future__ import annotations

import logging
import os
from typing import Any

import requests
from supabase import Client, create_client

logger = logging.getLogger(__name__)

GRAPH_API_BASE = "https://graph.instagram.com/v23.0"
GRAPH_API_TIMEOUT = 15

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
            raise RuntimeError("Supabase is not configured")
        _client = create_client(supabase_url, supabase_key)

    return _client


def _get_username(instagram_user_id: str, access_token: str) -> str | None:
    logger.warning("Instagram username lookup started for user_id=%s", instagram_user_id)
    response = requests.get(
        f"{GRAPH_API_BASE}/{instagram_user_id}",
        params={"fields": "username", "access_token": access_token},
        timeout=GRAPH_API_TIMEOUT,
    )
    logger.warning(
        "Instagram username lookup response for user_id=%s: status=%s",
        instagram_user_id,
        response.status_code,
    )
    response.raise_for_status()
    username = response.json().get("username")
    resolved_username = username.strip() if isinstance(username, str) and username.strip() else None
    logger.warning(
        "Instagram username lookup result for user_id=%s: username=%s",
        instagram_user_id,
        resolved_username or "<missing>",
    )
    return resolved_username


def sync_instagram_user(
    instagram_account_id: str,
    instagram_user_id: str,
    access_token: str,
) -> None:
    """Maintain one Instagram user row without affecting webhook processing."""
    client = _get_client()
    response = (
        client.table("instagram_users")
        .select("id, username")
        .eq("instagram_account_id", instagram_account_id)
        .eq("instagram_user_id", instagram_user_id)
        .limit(1)
        .execute()
    )
    row: dict[str, Any] | None = response.data[0] if response.data else None
    logger.warning(
        "Instagram user analytics row lookup: account_id=%s user_id=%s found=%s",
        instagram_account_id,
        instagram_user_id,
        row is not None,
    )

    if row is None:
        client.table("instagram_users").insert(
            {
                "instagram_account_id": instagram_account_id,
                "instagram_user_id": instagram_user_id,
            }
        ).execute()
        logger.warning(
            "Instagram user row inserted without username: account_id=%s user_id=%s",
            instagram_account_id,
            instagram_user_id,
        )
        return

    if isinstance(row.get("username"), str) and row["username"].strip():
        logger.warning(
            "Instagram username already exists: account_id=%s user_id=%s username=%s",
            instagram_account_id,
            instagram_user_id,
            row["username"],
        )
        return

    logger.warning(
        "Instagram user row has no username; fetching from Graph API: account_id=%s user_id=%s",
        instagram_account_id,
        instagram_user_id,
    )
    username = _get_username(instagram_user_id, access_token)
    if username:
        client.table("instagram_users").update({"username": username}).eq(
            "id", row["id"]
        ).execute()
        logger.warning(
            "Instagram username saved: account_id=%s user_id=%s username=%s",
            instagram_account_id,
            instagram_user_id,
            username,
        )
    else:
        logger.warning(
            "Instagram Graph API returned no username: account_id=%s user_id=%s",
            instagram_account_id,
            instagram_user_id,
        )


def run_instagram_user_analytics(account: Any, event: dict) -> None:
    """Resolve the participant from a webhook event and sync it."""
    sender_id = event.get("sender", {}).get("id")
    recipient_id = event.get("recipient", {}).get("id")

    if not sender_id or not recipient_id:
        sender_id = sender_id or event.get("from", {}).get("id")
        recipient_id = recipient_id or event.get("to", {}).get("id")

    if not sender_id or not recipient_id:
        logger.debug("Skipping Instagram analytics event without both participant IDs")
        return

    if str(recipient_id) == account.instagram_business_id:
        instagram_user_id = str(sender_id)
    elif str(sender_id) == account.instagram_business_id:
        instagram_user_id = str(recipient_id)
    else:
        logger.debug("Skipping Instagram analytics event for a different account")
        return

    sync_instagram_user(account.id, instagram_user_id, account.access_token)


def run_instagram_user_analytics_safely(account: Any, event: dict) -> None:
    try:
        run_instagram_user_analytics(account, event)
    except Exception:
        logger.exception("Instagram user analytics failed")