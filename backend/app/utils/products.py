import json
import os
import re

import numpy as np

from app.services.embeddings import generate_embedding, get_supabase_admin_client

DEFAULT_TARGET_USER_ID = os.getenv("DEFAULT_USER_ID") or "e15f2f1a-50ac-4a3a-b597-0472bb1cbd54"


def _calculate_keyword_score(query: str, name: str, category: str, description: str) -> float:
    """Calculate a keyword matching score between 0.0 and 1.0."""
    q = query.lower().strip()
    if not q:
        return 0.0

    name_lower = (name or "").lower()
    cat_lower = (category or "").lower()
    desc_lower = (description or "").lower()

    # Exact full match or substring in name/category
    if q in name_lower or (name_lower and name_lower in q):
        return 0.85
    if q in cat_lower or (cat_lower and cat_lower in q):
        return 0.75

    # Tokenized word overlap
    stop_words = {"the", "a", "an", "for", "in", "on", "at", "of", "and", "or", "to", "with", "is", "are", "do", "you", "have", "i", "want", "need", "looking", "can", "show", "me", "any", "some", "what"}
    query_tokens = [w for w in re.findall(r"\w+", q) if len(w) > 1 and w not in stop_words]

    if not query_tokens:
        return 0.0

    matches = 0
    total_weight = 0.0

    for token in query_tokens:
        if token in name_lower:
            matches += 1
            total_weight += 0.5
        elif token in cat_lower:
            matches += 1
            total_weight += 0.35
        elif token in desc_lower:
            matches += 1
            total_weight += 0.2

    if matches > 0:
        return min(0.9, total_weight / max(1, len(query_tokens)) + (0.3 if matches == len(query_tokens) else 0.1))

    return 0.0


def search_products(
    query: str,
    user_id: str = DEFAULT_TARGET_USER_ID,
    match_count: int = 5,
    min_similarity: float = 0.25,
):
    """Embed a customer query and find the most similar products with keyword fallback.

    Steps:
    1. Fetch active products for the given user from Supabase.
    2. Try to generate a 1024-dim embedding for the customer query via HuggingFace.
    3. Compute cosine similarity for products with ready embeddings.
    4. Compute keyword relevance score across product name, category, and description.
    5. Combine scores, sort by relevance, and return top matches.
    """
    effective_user_id = user_id or DEFAULT_TARGET_USER_ID
    print(f"[product_search] query: {query!r}")
    print(f"[product_search] user_id: {effective_user_id}")
    print(f"[product_search] match_count: {match_count}")

    # 1. Fetch all active products for this user using admin client (bypasses RLS)
    supabase = get_supabase_admin_client()
    try:
        result = (
            supabase.table("products")
            .select(
                "id, name, description, price, currency, image_url, "
                "attributes, embedding, stock_quantity, low_stock_threshold, in_stock, product_categories(name)"
            )
            .eq("user_id", effective_user_id)
            .eq("is_active", True)
            .execute()
        )
        products = result.data or []
    except Exception as exc:
        print(f"[product_search] Error fetching products: {exc}")
        return []

    print(f"[product_search] found {len(products)} active products in catalogue")
    if not products:
        return []

    # 2. Try to generate query embedding
    query_vec = None
    try:
        query_embedding = generate_embedding(query)
        query_vec = np.array(query_embedding, dtype="float32")
        print(f"[product_search] query embedding generated, dimension={len(query_embedding)}")
    except Exception as exc:
        print(f"[product_search] Warning: Query embedding generation failed ({exc}), falling back to keyword search")

    # 3. Score each product using semantic similarity and/or keyword matching
    scored = []
    for product in products:
        category_name = (product.get("product_categories") or {}).get("name", "")
        product_name = product.get("name", "")
        product_desc = product.get("description", "")

        semantic_score = 0.0
        emb = product.get("embedding")
        if query_vec is not None and emb:
            if isinstance(emb, str):
                try:
                    emb = json.loads(emb)
                except Exception:
                    emb = None
            if emb:
                product_vec = np.array(emb, dtype="float32")
                semantic_score = float(np.dot(query_vec, product_vec))

        keyword_score = _calculate_keyword_score(
            query=query,
            name=product_name,
            category=category_name,
            description=product_desc,
        )

        # Combined final score
        if semantic_score > 0 and keyword_score > 0:
            final_score = max(semantic_score, keyword_score) + 0.1
        elif semantic_score > 0:
            final_score = semantic_score
        else:
            final_score = keyword_score

        if final_score < min_similarity:
            continue

        scored.append(
            {
                "id": product["id"],
                "name": product_name,
                "description": product_desc,
                "price": product.get("price"),
                "currency": product.get("currency", "INR"),
                "category": category_name,
                "image_url": product.get("image_url"),
                "stock_quantity": product.get("stock_quantity", 0),
                "in_stock": product.get("in_stock", True),
                "similarity": round(float(final_score), 4),
            }
        )

    # 4. Sort by score (highest first) and return top matches
    scored.sort(key=lambda x: x["similarity"], reverse=True)
    top_results = scored[:match_count]

    print(f"[product_search] top {len(top_results)} results:")
    for r in top_results:
        print(f"  - {r['name']} (score={r['similarity']})")

    return top_results
