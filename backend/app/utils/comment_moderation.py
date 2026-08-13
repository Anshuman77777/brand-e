from app.services.embeddings import generate_embedding, get_supabase_client

DEFAULT_TARGET_USER_ID = "e15f2f1a-50ac-4a3a-b597-0472bb1cbd54"


def has_moderation_rule_match(comment: str, user_id: str = DEFAULT_TARGET_USER_ID) -> bool:
    print(f"[comment_moderation] checking comment: {comment!r}")
    print(f"[comment_moderation] target user id: {user_id}")

    comment_embedding = generate_embedding(comment)
    print(
        "[comment_moderation] embedding generated",
        f"dimension={len(comment_embedding)}",
    )

    supabase = get_supabase_client()
    result = supabase.rpc(
        "match_comment_moderation_rules",
        {
            "query_embedding": comment_embedding,
            "target_user_id": user_id,
        },
    ).execute()

    print(f"[comment_moderation] rpc raw result: {result}")
    print(f"[comment_moderation] rpc data: {getattr(result, 'data', None)}")

    has_match = bool(getattr(result, "data", None))
    print(f"[comment_moderation] has match: {has_match}")
    return has_match