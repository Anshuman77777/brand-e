import json
import os

import numpy as np

from app.services.embeddings import generate_embedding, get_supabase_admin_client

DEFAULT_TARGET_USER_ID = os.getenv("DEFAULT_USER_ID") or "e15f2f1a-50ac-4a3a-b597-0472bb1cbd54"


def search_products(
    query: str,
    user_id: str = DEFAULT_TARGET_USER_ID,
    match_count: int = 5,
    min_similarity: float = 0.3,
):
    """Embed a customer query and find the most similar products.

    Steps:
    1. Convert the query text into a 1024-dim embedding via HuggingFace.
    2. Fetch all active products with ready embeddings for the given user.
    3. Compute cosine similarity (dot product since vectors are L2-normalised).
    4. Return the top matches above the minimum similarity threshold.
    """
    effective_user_id = user_id or DEFAULT_TARGET_USER_ID
    print(f"[product_search] query: {query!r}")
    print(f"[product_search] user_id: {effective_user_id}")
    print(f"[product_search] match_count: {match_count}")

    # 1. Embed the customer query
    query_embedding = generate_embedding(query)
    query_vec = np.array(query_embedding, dtype="float32")
    print(f"[product_search] embedding generated, dimension={len(query_embedding)}")

    # 2. Fetch all products with ready embeddings for this brand using admin client (bypasses RLS)
    supabase = get_supabase_admin_client()
    result = (
        supabase.table("products")
        .select(
            "id, name, description, price, currency, image_url, "
            "attributes, embedding, stock_quantity, low_stock_threshold, in_stock, product_categories(name)"
        )
        .eq("user_id", effective_user_id)
        .eq("is_active", True)
        .eq("embedding_status", "ready")
        .execute()
    )
    products = result.data or []
    print(f"[product_search] found {len(products)} products with embeddings")

    if not products:
        return []

    # 3. Compute cosine similarity (dot product — embeddings are L2-normalised)
    scored = []
    for product in products:
        emb = product.get("embedding")
        if not emb:
            continue
        if isinstance(emb, str):
            try:
                emb = json.loads(emb)
            except Exception:
                continue
        product_vec = np.array(emb, dtype="float32")
        similarity = float(np.dot(query_vec, product_vec))

        if similarity < min_similarity:
            continue

        scored.append(
            {
                "id": product["id"],
                "name": product["name"],
                "description": product.get("description", ""),
                "price": product.get("price"),
                "currency": product.get("currency", "INR"),
                "category": (product.get("product_categories") or {}).get("name", ""),
                "image_url": product.get("image_url"),
                "stock_quantity": product.get("stock_quantity", 0),
                "in_stock": product.get("in_stock", True),
                "similarity": round(similarity, 4),
            }
        )

    # 4. Sort by similarity (highest first) and return top matches
    scored.sort(key=lambda x: x["similarity"], reverse=True)
    top_results = scored[:match_count]

    print(f"[product_search] top {len(top_results)} results:")
    for r in top_results:
        print(f"  - {r['name']} (similarity={r['similarity']})")

    return top_results
