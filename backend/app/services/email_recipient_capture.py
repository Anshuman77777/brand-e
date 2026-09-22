"""
Capture customer email addresses shared in Instagram DMs.

The webhook handler calls extract_emails() on every inbound DM
and save_recipient_emails() stores new addresses in the
email_recipients table, so email campaigns reach those
customers automatically. Uses its own lightweight Supabase
client (no heavy imports) so the webhook stays fast.
"""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from supabase import Client, create_client

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")
load_dotenv(BACKEND_DIR / "backend.env")
load_dotenv()

EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"
)

_client: Optional[Client] = None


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
                "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or "
                "SUPABASE_PUBLISHABLE_KEY) are required to store "
                "captured email recipients."
            )
        _client = create_client(supabase_url, supabase_key)
    return _client


# ============================================================
# EXTRACT
# ============================================================

def extract_emails(text: str) -> List[str]:
    """Return the unique email addresses found in a chat message."""
    found = EMAIL_PATTERN.findall(text or "")

    emails: List[str] = []
    seen = set()
    for email in found:
        cleaned = email.strip().strip(".,;:!?'\"")
        key = cleaned.lower()
        if key and key not in seen:
            seen.add(key)
            emails.append(key)

    return emails


# ============================================================
# STORE
# ============================================================

def save_recipient_emails(
    user_id: str,
    emails: List[str],
    name: Optional[str] = None,
    source: str = "instagram",
) -> Dict[str, Any]:
    """Store captured emails in email_recipients (deduplicated per user).

    Returns {"inserted": n, "existing": n}.
    """
    if not emails:
        return {"inserted": 0, "existing": 0}

    supabase = _get_client()
    inserted = 0
    existing = 0

    for email in emails:

        try:

            check = (
                supabase.table("email_recipients")
                .select("id")
                .eq("user_id", user_id)
                .eq("email", email)
                .limit(1)
                .execute()
            )

            if check.data:
                existing += 1
                continue

            try:
                supabase.table("email_recipients").insert(
                    {
                        "user_id": user_id,
                        "email": email,
                        "name": name,
                        "source": source,
                    }
                ).execute()
            except Exception:
                # 'source' column may not exist yet — retry without it
                supabase.table("email_recipients").insert(
                    {
                        "user_id": user_id,
                        "email": email,
                        "name": name,
                    }
                ).execute()

            inserted += 1

        except Exception as exc:
            print(f"[email_recipient_capture] could not save {email}: {exc}")

    return {"inserted": inserted, "existing": existing}
