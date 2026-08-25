from app.services.embeddings import generate_embedding, get_supabase_client
import json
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


def search_products(
    query: str,
    match_count: int = 10,
    match_threshold: float = 0.5,
    category_id: str | None = None,
):
    print(f"[product_search] query: {query!r}")
    print(f"[product_search] target user id: {DEFAULT_TARGET_USER_ID}")
    print(f"[product_search] match count: {match_count}")
    print(f"[product_search] match threshold: {match_threshold}")
    print(f"[product_search] category id: {category_id}")

    query_embedding = generate_embedding(query)

    print(
        "[product_search] embedding generated",
        f"dimension={len(query_embedding)}",
    )

    supabase = get_supabase_client()

    result = supabase.rpc(
        "search_products",
        {
            "p_query_embedding": query_embedding,
            "p_user_id": DEFAULT_TARGET_USER_ID,
            "p_category_id": category_id,
            "p_match_threshold": match_threshold,
            "p_match_count": match_count,
        },
    ).execute()

    print(f"[product_search] rpc raw result: {result}")
    print(f"[product_search] rpc data: {getattr(result, 'data', None)}")

    return json.dumps(result, ensure_ascii=False, default=str)