from app.services.embeddings import generate_embedding, get_supabase_client

DEFAULT_TARGET_USER_ID = "e15f2f1a-50ac-4a3a-b597-0472bb1cbd54"


def search_knowledge(query: str, match_count: int = 5):
    print(f"[knowledge_search] query: {query!r}")
    print(f"[knowledge_search] target user id: {DEFAULT_TARGET_USER_ID}")
    print(f"[knowledge_search] match count: {match_count}")

    query_embedding = generate_embedding(query)
    print(
        "[knowledge_search] embedding generated",
        f"dimension={len(query_embedding)}",
    )

    supabase = get_supabase_client()
    result = supabase.rpc(
        "match_knowledge",
        {
            "query_embedding": query_embedding,
            "target_user_id": DEFAULT_TARGET_USER_ID,
            "match_count": match_count,
        },
    ).execute()

    print(f"[knowledge_search] rpc raw result: {result}")
    print(f"[knowledge_search] rpc data: {getattr(result, 'data', None)}")
    return result.data