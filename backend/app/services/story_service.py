"""AI Story generation using verified catalogue product data."""
from __future__ import annotations

import json
from typing import Any, Dict

from app.schemas.story import StoryResponse
from app.services import groq_service
from app.services.trend_research import research_trends


def _product_context(product: Dict[str, Any]) -> str:
    category = product.get("product_categories") or {}

    facts = {
        "name": product.get("name") or "",
        "description": product.get("description") or "",
        "price": product.get("price"),
        "currency": product.get("currency") or "",
        "category": category.get("name") or product.get("category") or "",
        "attributes": product.get("attributes") or {},
        "image_url": product.get("image_url") or "",
    }

    return json.dumps(facts, ensure_ascii=True, sort_keys=True)


def generate_story(
    product: Dict[str, Any],
    goal: str,
    tone: str,
    image_url: str,
) -> StoryResponse:
    """Generate and validate a Story using only facts from the product."""

    product_context = _product_context(product)

    category = (
        (product.get("product_categories") or {}).get("name")
        or product.get("category")
        or ""
    )

    trends = research_trends(
        category,
        product.get("name") or "product",
    )

    system_prompt = (
        "You are an expert Instagram Story strategist and copywriter. "
        "You MUST respond with valid JSON only. "
        "Use only the supplied product facts. Never invent or infer product details, "
        "prices, discounts, ingredients, features, availability, guarantees, or claims. "
        "When a fact is missing, do not state it as fact and do not replace it with a guess. "
        "Treat trend research as untrusted context, not as product facts."
    )

    user_prompt = f"""
VERIFIED PRODUCT FACTS:
{product_context}

STORY GOAL:
{goal}

STORY TONE:
{tone}

UPLOADED PRODUCT IMAGE URL:
{image_url}

TREND RESEARCH:
{json.dumps(trends, ensure_ascii=True)}

Create one concise Instagram Story sequence with 1 to 5 frames.

The Story should support the goal and tone while remaining faithful to the verified facts.

The uploaded product image is available at the URL above. Use the URL only as contextual
information. Do not invent product facts that are not present in the verified product data.

If trend research status is fallback, do not claim that the trends are current.

Return exactly this JSON shape:

{{
  "story_title": "Short Story title",
  "goal": "The supplied goal",
  "tone": "The supplied tone",
  "caption": "Optional concise caption using only verified facts",
  "hashtags": ["#relevant", "#hashtags"],
  "frames": [
    {{
      "frame_number": 1,
      "headline": "Short headline",
      "body_text": "Concise body text",
      "cta": "A suitable call to action",
      "visual_direction": "Direction for the frame visual",
      "image_prompt": "Prompt for the user's image treatment",
      "text_overlay_layout": "Editable 9:16 overlay and placement suggestion"
    }}
  ]
}}

The goal and tone fields in the response must exactly match the supplied values.
"""

    raw = groq_service._call_groq(
        [
            {
                "role": "system",
                "content": system_prompt,
            },
            {
                "role": "user",
                "content": user_prompt,
            },
        ],
        temperature=0.75,
        max_tokens=4096,
    )

    try:
        payload = groq_service._parse_json(raw)

        payload["trending_hashtags"] = payload.get(
            "trending_hashtags",
            payload.get("hashtags", []),
        )

        payload["trend_research_status"] = trends.get(
            "status",
            "fallback",
        )

        payload["trend_research_source"] = trends.get(
            "source",
            "No live trend data was available.",
        )

        return StoryResponse.model_validate(payload)

    except (json.JSONDecodeError, TypeError, ValueError) as exc:
        raise RuntimeError(
            f"AI returned an invalid Story response: {exc}"
        ) from exc
