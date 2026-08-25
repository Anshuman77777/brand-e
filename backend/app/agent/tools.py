from __future__ import annotations

from langchain_core.tools import tool

from app.utils.knowledge import (
    search_knowledge as search_knowledge_query,
    search_products as search_products_query,
)



@tool
def search_knowledge(query: str, match_count: int = 5):
    """Search the knowledge base with embeddings and return matching rows."""
    return search_knowledge_query(query, match_count)

@tool
def search_products(query: str, match_count: int = 5):
    """Search the product catalogue using embeddings and return matching products."""
    return search_products_query(query, match_count)

TOOLS = [  search_knowledge,search_products]