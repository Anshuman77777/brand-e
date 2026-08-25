from __future__ import annotations

import json

from app.services.embeddings import get_supabase_client

DEFAULT_TARGET_USER_ID = "e15f2f1a-50ac-4a3a-b597-0472bb1cbd54"


def get_interaction_history(
    instagram_business_id: str,
    instagram_user_id: str,
    limit: int = 5,
):
    print(
        f"[interaction_history] target user id: "
        f"{DEFAULT_TARGET_USER_ID}"
    )
    print(
        f"[interaction_history] instagram business id: "
        f"{instagram_business_id!r}"
    )
    print(f"[interaction_history] limit: {limit}")

    supabase = get_supabase_client()

    result = supabase.rpc(
        "get_instagram_interaction_history",
        {
            "p_user_id": DEFAULT_TARGET_USER_ID,
            "p_instagram_business_id": instagram_business_id,
            "p_instagram_user_id":instagram_user_id,
            "p_limit": limit,
        },
    ).execute()

    print(f"[interaction_history] rpc raw result: {result}")
    print(
        "[interaction_history] rpc data:",
        getattr(result, "data", None),
    )

    return json.dumps(
        result.data or [],
        ensure_ascii=False,
        default=str,
    )