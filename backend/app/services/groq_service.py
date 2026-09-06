"""
Groq AI service — reusable functions for the AI Content Studio.

All functions communicate with the Groq API using plain httpx (already
in the project's requirements.txt).  Responses are parsed from JSON and
returned as plain Python dicts/lists so the router layer can freely
validate them against Pydantic schemas.
"""
from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

import httpx

import app.core.config as _cfg
from app.schemas.studio import BusinessContext

# Use dynamic property access so changes in .env + restart always take effect
def _groq_api_key() -> str:
    return _cfg.GROQ_API_KEY or ""

def _groq_model() -> str:
    return _cfg.GROQ_MODEL or "openai/gpt-oss-120b"

def _groq_base_url() -> str:
    return _cfg.GROQ_BASE_URL or "https://api.groq.com/openai/v1"


logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _build_business_context_block(ctx: BusinessContext) -> str:
    """Render the business context as a structured text block for prompts."""
    lines = [
        "=== BUSINESS PROFILE ===",
        f"Business Name      : {ctx.business_name or 'Not specified'}",
        f"Industry/Category  : {ctx.category or 'Not specified'}",
        f"Product/Service    : {ctx.product_service or 'Not specified'}",
        f"Description        : {ctx.description or 'Not specified'}",
        f"Target Audience    : {ctx.target_audience or 'Not specified'}",
        f"Location           : {ctx.location or 'Not specified'}",
        f"Brand Tone         : {ctx.brand_tone or 'Professional'}",
        f"Platform           : {ctx.platform or 'Instagram'}",
        f"Marketing Objective: {ctx.marketing_objective or 'Grow brand awareness'}",
        "========================",
    ]
    return "\n".join(lines)


def _call_groq(
    messages: List[Dict[str, str]],
    *,
    json_mode: bool = True,
    temperature: float = 0.8,
    max_tokens: int = 4096,
) -> str:
    """
    Make a synchronous call to the Groq Chat Completions endpoint.

    Returns the raw content string from the first choice.
    Raises RuntimeError on any failure so the router can catch and return
    a clean HTTP error to the client.
    """
    api_key = _groq_api_key()
    model = _groq_model()
    base_url = _groq_base_url()

    if not api_key or api_key == "your_groq_api_key_here":
        raise RuntimeError(
            "GROQ_API_KEY is not configured. "
            "Please add your Groq API key to backend/.env."
        )

    payload: Dict[str, Any] = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        with httpx.Client(timeout=60.0) as client:
            response = client.post(
                f"{base_url}/chat/completions",
                headers=headers,
                json=payload,
            )
    except httpx.TimeoutException:
        logger.exception("Groq request timed out for model=%s", model)
        raise RuntimeError("Request to Groq timed out. Please try again.")
    except httpx.RequestError as exc:
        logger.exception("Groq network request failed for model=%s", model)
        raise RuntimeError(f"Network error reaching Groq: {exc}")

    if response.status_code == 401:
        logger.error("Groq rejected the API key for model=%s status_code=%s", model, response.status_code)
        raise RuntimeError("Invalid Groq API key. Please check your GROQ_API_KEY.")
    if response.status_code == 429:
        logger.warning("Groq rate limit hit for model=%s status_code=%s body=%s", model, response.status_code, response.text[:500])
        raise RuntimeError(
            "Groq rate limit reached. Please wait a moment and try again."
        )
    if not response.is_success:
        try:
            detail = response.json().get("error", {}).get("message", response.text)
        except Exception:
            detail = response.text
        logger.error("Groq call failed for model=%s status_code=%s detail=%s", model, response.status_code, detail)
        raise RuntimeError(f"Groq returned an error: {detail}")

    try:
        data = response.json()
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        logger.exception("Unexpected Groq response format for model=%s body=%s", model, response.text[:1000])
        raise RuntimeError(f"Unexpected Groq response format: {exc}")

    return content


def _parse_json(raw: str, key: Optional[str] = None) -> Any:
    """
    Parse a JSON string.  When json_mode is used Groq guarantees valid JSON,
    but we still guard against edge cases.  If `key` is given, return
    data[key] — raises RuntimeError if missing.
    """
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Could not parse AI response as JSON: {exc}")

    if key is not None:
        if key not in data:
            raise RuntimeError(
                f"AI response missing expected key '{key}'. "
                f"Got keys: {list(data.keys())}"
            )
        return data[key]

    return data


# ---------------------------------------------------------------------------
# Public service functions
# ---------------------------------------------------------------------------

def generate_post_ideas(ctx: BusinessContext) -> List[Dict[str, Any]]:
    """
    Generate 5–10 trend-inspired post ideas personalised to the business.
    Returns a list of idea dicts matching PostIdea schema.
    """
    context_block = _build_business_context_block(ctx)

    system_prompt = (
        "You are an expert social media strategist and marketing copywriter. "
        "You create highly targeted, platform-specific content strategies. "
        "You MUST respond with valid JSON only."
    )

    user_prompt = f"""
{context_block}

Generate 7 unique, creative, trend-inspired content ideas for this business.
These are trend-INSPIRED ideas (not necessarily currently trending), crafted to
perform well based on proven content strategies for this industry and platform.

Each idea must be SPECIFIC to this exact business — not generic.

Respond with a JSON object in this exact format:
{{
  "ideas": [
    {{
      "title": "Short punchy title for the post idea",
      "content_concept": "2-3 sentence description of what the post contains and how it's executed",
      "hook": "The exact opening line or visual hook that grabs attention in the first second",
      "suggested_format": "One of: Reel, Carousel, Image Post, Story, Poll, Educational Post, Promotional Post, Behind-the-Scenes, Testimonial, Product Showcase",
      "target_audience": "Specific audience segment this idea targets",
      "marketing_objective": "Primary goal: awareness / engagement / conversion / retention",
      "cta": "Clear call-to-action for this post",
      "why_it_works": "1-2 sentences explaining the psychology or strategy behind why this idea would perform well"
    }}
  ]
}}
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.85,
    )
    ideas = _parse_json(raw, key="ideas")
    if not isinstance(ideas, list):
        raise RuntimeError("AI returned ideas in unexpected format.")
    return ideas


def generate_caption(
    ctx: BusinessContext,
    idea_title: str,
    idea_concept: str,
    idea_hook: str,
) -> Dict[str, str]:
    """
    Generate a full caption set for a specific post idea.
    Returns dict with main_caption, alternative_caption, opening_hook, cta.
    """
    context_block = _build_business_context_block(ctx)

    system_prompt = (
        "You are a professional social media copywriter who writes highly engaging, "
        "authentic captions that convert. You avoid generic AI-sounding language. "
        "You write in the exact brand tone specified. You MUST respond with valid JSON only."
    )

    user_prompt = f"""
{context_block}

POST IDEA:
Title   : {idea_title}
Concept : {idea_concept}
Hook    : {idea_hook}

Write a full caption package for this post. The caption must:
- Match the brand tone exactly
- Be written for {ctx.platform}
- Speak directly to: {ctx.target_audience or 'the target audience'}
- Sound authentic and human, NOT like generic AI-generated text
- Include relevant emojis if the brand tone allows

Respond with this JSON format:
{{
  "main_caption": "The primary caption (full, ready to post)",
  "alternative_caption": "A different angle/version of the same idea",
  "opening_hook": "A strong standalone hook line for the first line of the caption",
  "cta": "A specific, compelling call-to-action for the end of the post"
}}
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.9,
    )
    return _parse_json(raw)


def generate_hashtags(
    ctx: BusinessContext,
    idea_title: str,
    idea_concept: str,
) -> Dict[str, List[str]]:
    """
    Generate grouped hashtags relevant to the business and post.
    Returns dict with high_reach, niche, low_competition, location lists.
    """
    context_block = _build_business_context_block(ctx)

    system_prompt = (
        "You are an expert in social media growth and hashtag strategy. "
        "You generate hashtags that are genuinely relevant to the business and post content, "
        "not just popular hashtags. You MUST respond with valid JSON only."
    )

    user_prompt = f"""
{context_block}

POST IDEA:
Title   : {idea_title}
Concept : {idea_concept}
Platform: {ctx.platform}

Generate a strategic hashtag set for this exact post. All hashtags must be
directly relevant to the business, industry, and post content.

DO NOT just list generic popular hashtags. Make them specific and relevant.

Respond with this JSON format:
{{
  "high_reach": ["hashtag1", "hashtag2", ...],
  "niche": ["hashtag1", "hashtag2", ...],
  "low_competition": ["hashtag1", "hashtag2", ...],
  "location": ["hashtag1", "hashtag2", ...]
}}

Guidelines:
- high_reach: 5-8 broad hashtags with large audiences (millions of posts)
- niche: 8-12 industry-specific hashtags (hundreds of thousands of posts)
- low_competition: 6-10 very specific hashtags the target audience uses
- location: 3-6 location-specific hashtags (use empty list if location is "Online" or not set)
- Include the # symbol in each hashtag
- No spaces in hashtags
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.7,
    )
    return _parse_json(raw)


def generate_content_calendar(
    ctx: BusinessContext,
    days: int = 7,
) -> List[Dict[str, Any]]:
    """
    Generate a content calendar for the specified number of days.
    Returns list of CalendarEntry dicts.
    """
    context_block = _build_business_context_block(ctx)

    system_prompt = (
        "You are a senior content strategist who creates detailed, actionable "
        "social media content calendars. You create varied, strategic content mixes. "
        "You MUST respond with valid JSON only."
    )

    user_prompt = f"""
{context_block}

Create a {days}-day social media content calendar for this business.

Requirements:
- Vary content types across the calendar (don't repeat the same format)
- Include a mix of: educational, promotional, engagement, behind-the-scenes, testimonial
- Space out promotional content (no more than 30% of total posts)
- Make every post specific to this exact business

Respond with a JSON object in this format:
{{
  "entries": [
    {{
      "day": 1,
      "date_label": "Day 1 — Monday",
      "platform": "{ctx.platform}",
      "content_type": "e.g. Educational Carousel",
      "topic": "Specific topic for this post",
      "hook": "Opening hook for the post",
      "caption": "Full ready-to-use caption",
      "hashtags": ["#tag1", "#tag2", "#tag3"],
      "cta": "Call to action",
      "suggested_posting_time": "e.g. 9:00 AM — Morning audience peak"
    }}
  ]
}}

Generate all {days} entries.
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.8,
        max_tokens=8192,
    )
    entries = _parse_json(raw, key="entries")
    if not isinstance(entries, list):
        raise RuntimeError("AI returned calendar in unexpected format.")
    return entries


def generate_marketing_advice(
    ctx: BusinessContext,
    question: str,
) -> str:
    """
    Answer a marketing question using the full business context.
    Returns plain text answer (not JSON — we use non-JSON mode here).
    """
    context_block = _build_business_context_block(ctx)

    system_prompt = (
        "You are a business-specific marketing consultant and social media strategist. "
        "You have deep knowledge of the client's business (provided below) and you give "
        "specific, actionable, personalised advice — NOT generic marketing tips. "
        "When suggesting content ideas, always tie them back to the specific business. "
        "Format your response clearly with sections when appropriate. "
        "Be concise but thorough."
    )

    user_prompt = f"""
{context_block}

MARKETING QUESTION:
{question}

Give specific, actionable advice tailored to this exact business. 
Reference the business details when relevant. Avoid generic advice.
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        json_mode=False,
        temperature=0.75,
        max_tokens=2048,
    )
    return raw


def generate_image_prompt(
    ctx: BusinessContext,
    idea_title: str,
    idea_concept: str,
    platform: str = "Instagram Post",
    visual_style: str = "",
) -> Dict[str, str]:
    """
    Generate a high-quality image generation prompt for the post.
    Returns dict with image_prompt, aspect_ratio, style_notes.
    """
    context_block = _build_business_context_block(ctx)

    # Map platform to aspect ratio
    aspect_ratio_map = {
        "Instagram Post": "1:1",
        "Instagram Reel Cover": "9:16",
        "Instagram Story": "9:16",
        "Facebook Post": "16:9",
        "LinkedIn Post": "16:9",
        "Twitter/X Post": "16:9",
        "Pinterest": "2:3",
    }
    aspect_ratio = aspect_ratio_map.get(platform, "1:1")

    system_prompt = (
        "You are a professional art director and prompt engineer who creates "
        "precise, detailed image generation prompts for marketing visuals. "
        "You understand brand aesthetics, advertising photography, and platform requirements. "
        "You MUST respond with valid JSON only."
    )

    user_prompt = f"""
{context_block}

POST IDEA:
Title   : {idea_title}
Concept : {idea_concept}
Platform: {platform} (aspect ratio: {aspect_ratio})
Visual Style Preference: {visual_style or 'Match brand tone'}

Create a detailed image generation prompt for a marketing image for this post.

The prompt should:
- Be suitable for AI image generation (Stable Diffusion, DALL-E, Midjourney, etc.)
- Specify: subject, composition, lighting, color palette, mood, camera style
- Match the brand tone: {ctx.brand_tone}
- Be appropriate for {platform} marketing
- Reference the brand's aesthetic where relevant

Respond with this JSON format:
{{
  "image_prompt": "Complete, detailed image generation prompt (150-250 words)",
  "aspect_ratio": "{aspect_ratio}",
  "style_notes": "2-3 sentences explaining the visual direction and why it fits the brand"
}}
"""

    raw = _call_groq(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.8,
    )
    return _parse_json(raw)
