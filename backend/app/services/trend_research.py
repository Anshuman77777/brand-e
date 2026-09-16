"""Live-first marketing trend research for Story generation."""
from __future__ import annotations

import html
import logging
import re
from html.parser import HTMLParser
from typing import Any, Dict, List
from urllib.parse import quote_plus

import httpx

logger = logging.getLogger(__name__)
TREND_SEARCH_TIMEOUT = 8.0


class _SearchResultParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_result = False
        self.in_title = False
        self.current: Dict[str, str] = {}
        self.results: List[Dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        classes = attributes.get("class", "") or ""
        if tag == "a" and "result__a" in classes:
            self.in_result = True
            self.in_title = True
            self.current = {"title": "", "url": attributes.get("href", "")}

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.current["title"] += data

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self.in_title:
            self.in_title = False
            self.in_result = False
            if self.current.get("title"):
                self.results.append({
                    "title": html.unescape(" ".join(self.current["title"].split())),
                    "url": self.current.get("url", ""),
                })


def _fallback(category: str) -> Dict[str, Any]:
    return {
        "status": "fallback",
        "source": "No live trend data was available.",
        "query": category,
        "items": [],
        "angles": [],
        "hooks": [],
        "keywords": [],
        "hashtags": [],
    }


def research_trends(category: str, product_name: str) -> Dict[str, Any]:
    """Retrieve recent public search results or return an explicit fallback."""
    query = f"Instagram marketing trends {category} {product_name} 2026"
    url = f"https://html.duckduckgo.com/html/?q={quote_plus(query)}"
    try:
        response = httpx.get(
            url,
            headers={"User-Agent": "Brand-E Story Research/1.0"},
            timeout=TREND_SEARCH_TIMEOUT,
            follow_redirects=True,
        )
        response.raise_for_status()
        parser = _SearchResultParser()
        parser.feed(response.text)
        items = parser.results[:5]
        if not items:
            return _fallback(category)
        return {
            "status": "live",
            "source": "DuckDuckGo public search results",
            "query": query,
            "items": items,
            "angles": [],
            "hooks": [],
            "keywords": [],
            "hashtags": [],
        }
    except (httpx.HTTPError, TimeoutError, ValueError) as exc:
        logger.warning("Story trend research unavailable: %s", exc)
        return _fallback(category)
