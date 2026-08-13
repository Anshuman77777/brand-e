from __future__ import annotations

from langchain_core.tools import tool

from app.utils.knowledge import search_knowledge as search_knowledge_query


@tool
def get_weather(city: str) -> str:
    """Return a very simple hardcoded weather summary for a city."""
    return f"The weather in {city} is sunny and warm."


@tool
def get_time_zone(city: str) -> str:
    """Return a very simple hardcoded timezone note for a city."""
    return f"{city} is in the UTC timezone."


@tool
def search_knowledge(query: str, match_count: int = 5):
    """Search the knowledge base with embeddings and return matching rows."""
    return search_knowledge_query(query, match_count)


TOOLS = [get_weather, get_time_zone, search_knowledge]
