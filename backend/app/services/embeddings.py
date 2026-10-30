import os
import hashlib
import json
import math
from typing import Any, Dict, List, Optional

import httpx
import numpy as np
from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

OPEN_ROUTER_API_KEY = os.getenv("OPEN_ROUTER")
EMBEDDING_MODEL = os.getenv("OPEN_ROUTER_EMBEDDING_MODEL", "baai/bge-m3")
OPEN_ROUTER_EMBEDDINGS_URL = "https://openrouter.ai/api/v1/embeddings"
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

_client: Optional[Client] = None
_admin_client: Optional[Client] = None


def get_supabase_client() -> Client:
    """Create and cache a Supabase client for persistence."""
    global _client

    if _client is None:
        if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
            raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")
        _client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

    return _client


def get_supabase_admin_client() -> Client:
    """Create and cache the server-only client used for embedding writes."""
    global _admin_client

    if _admin_client is None:
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")
        _admin_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    return _admin_client


def generate_embedding(text: str) -> List[float]:
    """Generate an embedding using OpenRouter's embeddings-compatible API."""
    if not OPEN_ROUTER_API_KEY:
        raise RuntimeError("OPEN_ROUTER must be set to generate embeddings")

    try:
        response = httpx.post(
            OPEN_ROUTER_EMBEDDINGS_URL,
            headers={
                "Authorization": f"Bearer {OPEN_ROUTER_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": EMBEDDING_MODEL,
                "input": text,
            },
            timeout=30.0,
        )
        response.raise_for_status()
        body = response.json()
        emb = body["data"][0]["embedding"]
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
        raise RuntimeError(f"OpenRouter embedding request failed: {exc}") from exc

    emb = np.array(emb, dtype="float32")
    norm = np.linalg.norm(emb)
    if emb.ndim != 1 or emb.size != 1024 or not math.isfinite(float(norm)) or norm == 0:
        raise ValueError(f"Expected a finite 1024-dimensional embedding, got shape {emb.shape}")
    emb = emb / norm
    return emb.tolist()


def build_product_searchable_text(
    name: str,
    category: str,
    description: str,
    attributes: Optional[Dict[str, Any]] = None,
) -> str:
    """Create the single text representation embedded for a product."""
    attribute_text = json.dumps(attributes or {}, sort_keys=True, ensure_ascii=True)
    return (
        f"Product name: {name}\n"
        f"Category: {category}\n"
        f"Description: {description}\n"
        f"Attributes: {attribute_text}"
    )


def embed_product(product_id: str, user_id: str) -> Dict[str, Any]:
    """Generate and persist one product embedding using generate_embedding()."""
    supabase = get_supabase_admin_client()
    result = (
        supabase.table("products")
        .select("id, user_id, name, description, attributes, product_categories(name)")
        .eq("id", product_id)
        .eq("user_id", user_id)
        .execute()
    )
    product = (result.data or [None])[0]
    if not product:
        raise ValueError("Product not found")

    category = (product.get("product_categories") or {}).get("name", "")
    searchable_text = build_product_searchable_text(
        product["name"],
        category,
        product.get("description", ""),
        product.get("attributes", {}) or {},
    )
    content_hash = hashlib.sha256(searchable_text.encode("utf-8")).hexdigest()

    supabase.table("products").update({
        "searchable_text": searchable_text,
        "content_hash": content_hash,
        "embedding_status": "processing",
        "embedding_error": None,
    }).eq("id", product_id).eq("user_id", user_id).execute()

    try:
        embedding = generate_embedding(searchable_text)
        updated = (
            supabase.table("products")
            .update({
                "searchable_text": searchable_text,
                "content_hash": content_hash,
                "embedding": embedding,
                "embedding_status": "ready",
                "embedding_error": None,
            })
            .eq("id", product_id)
            .eq("user_id", user_id)
            .execute()
        )
        return updated.data[0] if updated.data else {"id": product_id, "embedding_status": "ready"}
    except Exception as exc:
        supabase.table("products").update({
            "embedding_status": "failed",
            "embedding_error": str(exc)[:500],
        }).eq("id", product_id).eq("user_id", user_id).execute()
        raise


def generate_embeddings(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for multiple text inputs using OpenRouter."""
    return [generate_embedding(text) for text in texts]


def chunk_text(text: str, chunk_size: int = 300, overlap: int = 50) -> List[str]:
    """Split content into overlapping chunks."""
    if not text:
        return []

    words = text.split()
    if len(words) <= chunk_size:
        return [text]

    chunks: List[str] = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk_words = words[start:end]
        if not chunk_words:
            break
        chunks.append(" ".join(chunk_words))
        if end == len(words):
            break
        start = max(0, end - overlap)

    return chunks


def build_embedding_inputs(title: str, content: str) -> List[str]:
    """Create embedding inputs from the title and overlapping content chunks."""
    inputs = [title]
    inputs.extend(chunk_text(content))
    return inputs


def store_embeddings(document_id: str, title: str, content: str, metadata: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    """Generate embeddings for title and content chunks, then store them in the embeddings table."""
    client = get_supabase_client()
    texts = build_embedding_inputs(title, content)
    embeddings = generate_embeddings(texts)

    rows: List[Dict[str, Any]] = []
    for index, (text, embedding) in enumerate(zip(texts, embeddings)):
        rows.append(
            {
                "document_id": document_id,
                "chunk_index": index,
                "chunk_text": text,
                "embedding": embedding,
                "metadata": metadata or {},
            }
        )

    if rows:
        client.table("knowledge_embeddings").insert(rows).execute()

    return rows