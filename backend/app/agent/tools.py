from __future__ import annotations

import json

from langchain_core.tools import tool

from app.utils.knowledge import search_knowledge as search_knowledge_query
from app.utils.products import search_products as search_products_query


@tool
def get_weather(city: str) -> str:
    """Return a very simple hardcoded weather summary for a city."""
    return f"The weather in {city} is sunny and warm."


@tool
def get_time_zone(city: str) -> str:
    """Return a very simple hardcoded timezone note for a city."""
    return f"{city} is in the UTC timezone."


@tool
def search_knowledge(query: str, match_count: int = 5) -> str:
    """Search the knowledge base with embeddings and return matching rows."""
    result = search_knowledge_query(query, match_count)
    return json.dumps(result, default=str) if result else "No knowledge found."


@tool
def search_products(query: str, match_count: int = 5) -> str:
    """Search the product catalogue for items matching a customer's request.

    Use this tool when a customer asks about products, wants recommendations,
    or describes what they are looking for. For example: 'red top for summer',
    'affordable skincare', 'gift for mom'. Returns the most relevant products
    ranked by semantic similarity.
    """
    results = search_products_query(query, match_count=match_count)
    if not results:
        return (
            "No matching products were found in the catalogue for this query. "
            "The business does not currently carry or sell items matching this request. "
            "Politely let the customer know that this product is not available in "
            "the current collection and suggest they check back later or ask about "
            "other products you do carry."
        )
    return json.dumps(results, default=str)


TOOLS = [get_weather, get_time_zone, search_knowledge, search_products]

