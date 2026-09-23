from __future__ import annotations

import logging
import os
from datetime import datetime, timedelta, timezone
from typing import Any

import requests
from supabase import Client, create_client

from app.analytics.instagram_analytics import (
    SPAM_WINDOW_SECONDS,
    classify_instagram_content,
    compute_spam_score,
)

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
) -> str | None:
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
        created = (
            client.table("instagram_users")
            .select("id")
            .eq("instagram_account_id", instagram_account_id)
            .eq("instagram_user_id", instagram_user_id)
            .limit(1)
            .execute()
        )
        return str(created.data[0]["id"]) if created.data else None

    if isinstance(row.get("username"), str) and row["username"].strip():
        logger.warning(
            "Instagram username already exists: account_id=%s user_id=%s username=%s",
            instagram_account_id,
            instagram_user_id,
            row["username"],
        )
        return str(row["id"])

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
    return str(row["id"])


def _event_content(event: dict) -> str | None:
    message = event.get("message")
    if isinstance(message, dict) and isinstance(message.get("text"), str):
        return message["text"].strip() or None
    for field in ("message", "text", "comment_text"):
        value = event.get(field)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def _event_type(event: dict) -> str:
    return "dm" if isinstance(event.get("message"), dict) else "comment"


def _event_participant(account: Any, event: dict) -> tuple[str | None, str | None]:
    """Return the external Instagram ID and normalized event direction."""
    sender_id = event.get("sender", {}).get("id")
    recipient_id = event.get("recipient", {}).get("id")
    if not sender_id or not recipient_id:
        sender_id = sender_id or event.get("from", {}).get("id")
        recipient_id = recipient_id or event.get("to", {}).get("id")

    business_id = str(account.instagram_business_id)
    if sender_id and str(sender_id) == business_id:
        return (str(recipient_id) if recipient_id else None), "outgoing"
    if recipient_id and str(recipient_id) == business_id:
        return str(sender_id), "incoming"

    # Instagram comment webhook values generally include `from`, but no recipient.
    if _event_type(event) == "comment" and sender_id:
        return str(sender_id), "incoming"
    return None, None


def write_instagram_analytics(
    account: Any,
    event: dict,
    instagram_user_row_id: str | None,
    direction: str | None,
) -> None:
    """Persist an immutable event row; classification failures leave AI fields null."""
    content = _event_content(event)
    classification = None
    if content:
        try:
            classification = classify_instagram_content(content)
        except Exception:
            logger.exception("Instagram analytics classification failed")

    recent_messages: list[dict[str, Any]] = []
    if content and direction == "incoming" and instagram_user_row_id:
        since = datetime.now(timezone.utc) - timedelta(seconds=SPAM_WINDOW_SECONDS)
        recent_response = (
            _get_client()
            .table("instagram_analytics")
            .select("instagram_user_id, direction, content, created_at")
            .eq("instagram_account_id", account.id)
            .eq("direction", "incoming")
            .gte("created_at", since.isoformat())
            .execute()
        )
        recent_messages = recent_response.data or []

    spam_score = compute_spam_score(
        content,
        classification.intent if classification else None,
        instagram_user_row_id,
        recent_messages,
    )

    payload = {
        "instagram_account_id": account.id,
        "instagram_user_id": instagram_user_row_id,
        "event_type": _event_type(event),
        "direction": direction,
        "content": content,
        "sentiment": classification.sentiment.value if classification else None,
        "sentiment_confidence": classification.sentiment_confidence if classification else None,
        "intent": classification.intent.value if classification else None,
        "spam_score": spam_score,
        "raw_data": event,
    }
    _get_client().table("instagram_analytics").insert(payload).execute()


def write_instagram_inbox(
    instagram_account_id: str,
    instagram_user_row_id: str,
    text: str,
) -> None:
    """Store a human-escalation message using the internal foreign-key UUIDs."""
    _get_client().table("instagram_inbox").insert(
        {
            "instagram_account_id": instagram_account_id,
            "instagram_user_id": instagram_user_row_id,
            "text": text,
        }
    ).execute()


def run_instagram_user_analytics(account: Any, event: dict) -> None:
    """Sync the participant and store one analytics event without changing webhook flow."""
    instagram_user_id, direction = _event_participant(account, event)
    instagram_user_row_id = None
    if instagram_user_id:
        instagram_user_row_id = sync_instagram_user(
            account.id, instagram_user_id, account.access_token
        )
    write_instagram_analytics(account, event, instagram_user_row_id, direction)


def run_instagram_user_analytics_safely(account: Any, event: dict) -> None:
    try:
        run_instagram_user_analytics(account, event)
    except Exception:
        logger.exception("Instagram user analytics failed")
