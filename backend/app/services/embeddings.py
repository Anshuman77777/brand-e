import os
from typing import Any, Dict, List, Optional

import numpy as np
from dotenv import load_dotenv
from huggingface_hub import InferenceClient
from supabase import Client, create_client

load_dotenv()

HF_MODEL_ID = os.getenv("HF_MODEL_ID", "BAAI/bge-m3")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")

_client: Optional[Client] = None

client = InferenceClient(
    provider="hf-inference",
    api_key=os.getenv("HF_TOKEN"),
)


def get_supabase_client() -> Client:
    """Create and cache a Supabase client for persistence."""
    global _client

    if _client is None:
        if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
            raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")
        _client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

    return _client


def generate_embedding(text: str) -> List[float]:
    """Generate an embedding for a single text input using the Hugging Face inference API."""
    emb = client.feature_extraction(text, model=HF_MODEL_ID)

    if isinstance(emb[0], list):
        emb = emb[0]

    emb = np.array(emb, dtype="float32")
    emb = emb / np.linalg.norm(emb)
    return emb.tolist()


def generate_embeddings(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for multiple text inputs using the Hugging Face inference API."""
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