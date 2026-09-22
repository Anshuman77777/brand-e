"""
Bulk email delivery for the Email Automation module.

- get_recipients(): the brand's customer email list
  (email_recipients table, with a fallback to opted-in leads)
- send_campaign_bulk(): send one campaign to ALL recipients and
  log every delivery in campaign_sends
- run_email_scheduler(): background loop that bulk-sends due
  scheduled campaigns (started from the FastAPI lifespan)
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.email import send_email
from app.services.embeddings import get_supabase_admin_client

SCHEDULER_INTERVAL_SECONDS = 30


# ============================================================
# RECIPIENTS
# ============================================================

def get_recipients(user_id: str) -> List[Dict[str, Optional[str]]]:
    """Return the customer emails a campaign should be sent to.

    Primary source: the email_recipients table (each row is one
    customer email). Fallback: opted-in leads from the leads table
    so existing data keeps working before the new table is seeded.
    """
    supabase = get_supabase_admin_client()

    recipients: List[Dict[str, Optional[str]]] = []

    try:
        result = (
            supabase
            .table("email_recipients")
            .select("id, email, name")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        rows = result.data or []
    except Exception as exc:
        print(f"[email_sender] email_recipients unavailable ({exc}); falling back to leads")
        rows = []

    recipients = [
        {
            "email": (row.get("email") or "").strip(),
            "name": row.get("name"),
        }
        for row in rows
        if (row.get("email") or "").strip()
    ]

    if recipients:
        return recipients

    # Fallback: opted-in leads with an email address
    try:
        result = (
            supabase
            .table("leads")
            .select("id, email")
            .eq("user_id", user_id)
            .eq("email_opt_in", True)
            .not_.is_("email", "null")
            .execute()
        )
    except Exception as exc:
        print(f"[email_sender] leads fallback unavailable ({exc})")
        return []

    return [
        {
            "email": (row.get("email") or "").strip(),
            "name": None,
        }
        for row in (result.data or [])
        if (row.get("email") or "").strip()
    ]


# ============================================================
# BULK SEND
# ============================================================

def _log_sends(
    automation_id: Optional[str],
    user_id: str,
    results: List[Dict[str, Any]],
) -> None:
    supabase = get_supabase_admin_client()
    for item in results:
        try:
            supabase.table("campaign_sends").insert(
                {
                    "automation_id": automation_id,
                    "user_id": user_id,
                    "recipient_email": item["email"],
                    "status": item["status"],
                    "error": item.get("error"),
                }
            ).execute()
        except Exception as exc:
            print(f"[email_sender] could not log send for {item.get('email')}: {exc}")


def send_campaign_bulk(
    subject: str,
    content: str,
    user_id: str,
    automation_id: Optional[str] = None,
) -> Dict[str, Any]:
    """Send the email to every recipient. Returns per-email counts."""
    recipients = get_recipients(user_id)

    if not recipients:
        return {
            "total_recipients": 0,
            "sent_count": 0,
            "failed_count": 0,
            "sent": [],
            "failed": [],
        }

    sent: List[str] = []
    failed: List[Dict[str, str]] = []

    for recipient in recipients:
        email = recipient["email"]
        if not email:
            continue
        try:
            send_email(
                to_email=email,
                subject=subject,
                html_content=content,
            )
            sent.append(email)
        except Exception as exc:
            failed.append(
                {
                    "email": email,
                    "error": str(exc),
                }
            )

    results = (
        [
            {"email": email, "status": "sent"}
            for email in sent
        ]
        + [
            {
                "email": item["email"],
                "status": "failed",
                "error": item["error"],
            }
            for item in failed
        ]
    )
    _log_sends(automation_id, user_id, results)

    return {
        "total_recipients": len(recipients),
        "sent_count": len(sent),
        "failed_count": len(failed),
        "sent": sent,
        "failed": failed,
    }


# ============================================================
# SCHEDULER
# ============================================================

def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _send_due_campaigns_once() -> int:
    """Bulk-send every scheduled campaign whose time has come.

    Returns the number of campaigns processed.
    """
    supabase = get_supabase_admin_client()

    try:
        result = (
            supabase
            .table("email_automations")
            .select("id, user_id, email_subject, email_content")
            .eq("status", "scheduled")
            .lte("schedule_at", _utc_now_iso())
            .execute()
        )
        due = result.data or []
    except Exception as exc:
        print(f"[email_scheduler] due-campaign query failed: {exc}")
        return 0

    processed = 0

    for campaign in due:

        campaign_id = campaign.get("id")
        user_id = campaign.get("user_id")
        subject = (campaign.get("email_subject") or "").strip()
        content = (campaign.get("email_content") or "").strip()

        if not campaign_id or not user_id or not subject or not content:
            continue

        try:

            outcome = send_campaign_bulk(
                subject=subject,
                content=content,
                user_id=str(user_id),
                automation_id=str(campaign_id),
            )

            try:
                supabase.table("email_automations").update(
                    {
                        "status": "sent",
                        "last_sent_at": _utc_now_iso(),
                        "sent_count": outcome["sent_count"],
                    }
                ).eq("id", campaign_id).execute()
            except Exception as status_exc:
                print(f"[email_scheduler] could not update status for {campaign_id}: {status_exc}")

            processed += 1

            print(
                f"[email_scheduler] campaign {campaign_id} sent: "
                f"{outcome['sent_count']} ok, {outcome['failed_count']} failed"
            )

        except Exception as exc:
            print(f"[email_scheduler] campaign {campaign_id} failed: {exc}")

    return processed


async def run_email_scheduler() -> None:
    """Background loop — bulk-sends scheduled campaigns when due."""
    print("[email_scheduler] started")
    while True:
        try:
            sent = await asyncio.to_thread(_send_due_campaigns_once)
            if sent:
                print(f"[email_scheduler] processed {sent} due campaign(s)")
        except Exception as exc:
            print(f"[email_scheduler] loop error: {exc}")
        await asyncio.sleep(SCHEDULER_INTERVAL_SECONDS)
