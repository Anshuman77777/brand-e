from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv
from supabase import Client, create_client

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")
load_dotenv(BACKEND_DIR / "backend.env")
load_dotenv()


@dataclass(frozen=True)
class InstagramAccount:
    id: str
    user_id: str
    instagram_business_id: str
    access_token: str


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
                "SUPABASE_PUBLISHABLE_KEY are required "
                "to access Instagram accounts."
            )
        _client = create_client(supabase_url, supabase_key)

    return _client


def _account_from_row(row: dict) -> InstagramAccount:
    return InstagramAccount(
        id=str(row["id"]),
        user_id=str(row["user_id"]),
        instagram_business_id=str(row["instagram_business_id"]),
        access_token=str(row["access_token"]),
    )


def _find_account(column: str, value: str) -> InstagramAccount | None:
    response = (
        _get_client()
        .table("instagram_accounts")
        .select("id, user_id, instagram_business_id, access_token")
        .eq(column, value)
        .limit(1)
        .execute()
    )
    row = response.data[0] if response.data else None
    return _account_from_row(row) if row else None


def get_by_business_id(instagram_business_id: str) -> InstagramAccount | None:
    return _find_account("instagram_business_id", instagram_business_id)


def get_by_user_id(user_id: str) -> InstagramAccount | None:
    return _find_account("user_id", user_id)
