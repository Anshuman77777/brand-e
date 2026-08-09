from __future__ import annotations

from langchain_core.tools import tool


@tool
def get_weather(city: str) -> str:
    """Return a very simple hardcoded weather summary for a city."""
    return f"The weather in {city} is sunny and warm."


@tool
def get_time_zone(city: str) -> str:
    """Return a very simple hardcoded timezone note for a city."""
    return f"{city} is in the UTC timezone."


TOOLS = [get_weather, get_time_zone]
