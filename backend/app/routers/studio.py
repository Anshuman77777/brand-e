"""
AI Content Studio router.

All endpoints receive business context + optional extra parameters,
call the appropriate Groq service function, validate the response,
and return structured data to the frontend.

Error handling strategy:
  - RuntimeError from groq_service → 503 with the error message
  - NotImplementedError from image_service → 503 with setup instructions
  - Pydantic validation errors → 422 (FastAPI default)
  - Never expose raw tracebacks or internal details to the client
"""
from __future__ import annotations

import logging
from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException

from app.schemas.studio import (
    CalendarRequest,
    CalendarResponse,
    CaptionRequest,
    CaptionResponse,
    HashtagRequest,
    HashtagResponse,
    ImagePromptRequest,
    ImagePromptResponse,
    MarketingAdviceRequest,
    MarketingAdviceResponse,
    PostIdea,
    PostIdeasRequest,
    PostIdeasResponse,
)
from app.schemas.story import StoryRequest, StoryResponse
from app.services import groq_service
from app.services import story_service
from app.services.image_service import (
    generate_marketing_image,
    is_image_generation_configured,
)
from app.services.embeddings import get_supabase_admin_client
from app.core.auth import get_current_user_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/studio", tags=["AI Content Studio"])


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _groq_error(exc: Exception) -> HTTPException:
    """Convert a service-level error into a clean 503 for the client."""
    logger.error("Groq service error: %s", exc)
    return HTTPException(status_code=503, detail=str(exc))


def _get_product_for_user(product_id: str, user_id: str) -> dict:
    """Load a product and distinguish missing records from ownership failures."""
    client = get_supabase_admin_client()
    response = (
        client.table("products")
        .select("*, product_categories(name)")
        .eq("id", product_id)
        .limit(1)
        .execute()
    )
    product = response.data[0] if response.data else None
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    if str(product.get("user_id")) != str(user_id):
        raise HTTPException(status_code=403, detail="You are not authorized to use this product.")
    return product


# ---------------------------------------------------------------------------
# POST /studio/post-ideas
# ---------------------------------------------------------------------------

@router.post("/post-ideas", response_model=PostIdeasResponse)
async def post_ideas(payload: PostIdeasRequest):
    """Generate 5–10 trend-inspired post ideas for the business."""
    try:
        raw_ideas = groq_service.generate_post_ideas(payload.context)
    except RuntimeError as exc:
        raise _groq_error(exc)

    # Normalise — ensure all required fields exist
    ideas = []
    for item in raw_ideas:
        ideas.append(
            PostIdea(
                title=item.get("title", "Untitled Idea"),
                content_concept=item.get("content_concept", item.get("concept", "")),
                hook=item.get("hook", ""),
                suggested_format=item.get("suggested_format", item.get("format", "Post")),
                target_audience=item.get("target_audience", item.get("audience", "")),
                marketing_objective=item.get("marketing_objective", item.get("objective", "")),
                cta=item.get("cta", ""),
                why_it_works=item.get("why_it_works", item.get("why", "")),
            )
        )

    return PostIdeasResponse(ideas=ideas)


# ---------------------------------------------------------------------------
# POST /studio/story
# ---------------------------------------------------------------------------

@router.post("/story", response_model=StoryResponse)
async def story(payload: StoryRequest, user_id: str = Depends(get_current_user_id)):
    """Generate a short Instagram Story from an owned catalogue product."""
    product = _get_product_for_user(payload.product_id, user_id)
    try:
        return story_service.generate_story(
            product=product,
            goal=payload.goal,
            tone=payload.tone,
            image_url=payload.image_url,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)


# ---------------------------------------------------------------------------
# POST /studio/caption
# ---------------------------------------------------------------------------

@router.post("/caption", response_model=CaptionResponse)
async def caption(payload: CaptionRequest):
    """Generate a caption set for a specific post idea."""
    try:
        result = groq_service.generate_caption(
            ctx=payload.context,
            idea_title=payload.idea_title,
            idea_concept=payload.idea_concept,
            idea_hook=payload.idea_hook,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)

    return CaptionResponse(
        main_caption=result.get("main_caption", ""),
        alternative_caption=result.get("alternative_caption", ""),
        opening_hook=result.get("opening_hook", ""),
        cta=result.get("cta", ""),
    )


# ---------------------------------------------------------------------------
# POST /studio/hashtags
# ---------------------------------------------------------------------------

@router.post("/hashtags", response_model=HashtagResponse)
async def hashtags(payload: HashtagRequest):
    """Generate grouped hashtags for the business and post."""
    try:
        result = groq_service.generate_hashtags(
            ctx=payload.context,
            idea_title=payload.idea_title,
            idea_concept=payload.idea_concept,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)

    return HashtagResponse(
        high_reach=result.get("high_reach", []),
        niche=result.get("niche", []),
        low_competition=result.get("low_competition", []),
        location=result.get("location", []),
    )


# ---------------------------------------------------------------------------
# POST /studio/calendar
# ---------------------------------------------------------------------------

@router.post("/calendar", response_model=CalendarResponse)
async def calendar(payload: CalendarRequest):
    """Generate a content calendar for 7, 14, or 30 days."""
    try:
        entries_raw = groq_service.generate_content_calendar(
            ctx=payload.context,
            days=payload.days,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)

    from app.schemas.studio import CalendarEntry

    entries = []
    for i, item in enumerate(entries_raw, start=1):
        entries.append(
            CalendarEntry(
                day=item.get("day", i),
                date_label=item.get("date_label", f"Day {i}"),
                platform=item.get("platform", payload.context.platform),
                content_type=item.get("content_type", "Post"),
                topic=item.get("topic", ""),
                hook=item.get("hook", ""),
                caption=item.get("caption", ""),
                hashtags=item.get("hashtags", []),
                cta=item.get("cta", ""),
                suggested_posting_time=item.get("suggested_posting_time", ""),
            )
        )

    return CalendarResponse(entries=entries)


# ---------------------------------------------------------------------------
# POST /studio/advice
# ---------------------------------------------------------------------------

@router.post("/advice", response_model=MarketingAdviceResponse)
async def marketing_advice(payload: MarketingAdviceRequest):
    """AI marketing assistant — answer a business-specific question."""
    try:
        answer = groq_service.generate_marketing_advice(
            ctx=payload.context,
            question=payload.question,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)

    return MarketingAdviceResponse(answer=answer)


# ---------------------------------------------------------------------------
# POST /studio/image-prompt
# ---------------------------------------------------------------------------

@router.post("/image-prompt", response_model=ImagePromptResponse)
async def image_prompt(payload: ImagePromptRequest):
    """Generate a high-quality image generation prompt for the post."""
    try:
        result = groq_service.generate_image_prompt(
            ctx=payload.context,
            idea_title=payload.idea_title,
            idea_concept=payload.idea_concept,
            platform=payload.platform,
            visual_style=payload.visual_style,
        )
    except RuntimeError as exc:
        raise _groq_error(exc)

    return ImagePromptResponse(
        image_prompt=result.get("image_prompt", ""),
        aspect_ratio=result.get("aspect_ratio", "1:1"),
        style_notes=result.get("style_notes", ""),
    )


# ---------------------------------------------------------------------------
# POST /studio/generate-image
# ---------------------------------------------------------------------------

@router.post("/generate-image")
async def generate_image(payload: Dict[str, Any]):
    """
    Generate a marketing image.

    Returns 503 if no image generation provider is configured.
    """
    if not is_image_generation_configured():
        raise HTTPException(
            status_code=503,
            detail=(
                "Image generation is not configured yet. "
                "Set IMAGE_GENERATION_PROVIDER and IMAGE_GENERATION_API_KEY "
                "in backend/.env to enable this feature."
            ),
        )

    prompt = payload.get("prompt", "")
    aspect_ratio = payload.get("aspect_ratio", "1:1")

    try:
        image_bytes = generate_marketing_image(prompt, aspect_ratio)
    except NotImplementedError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    from fastapi.responses import Response
    return Response(content=image_bytes, media_type="image/png")


# ---------------------------------------------------------------------------
# GET /studio/status
# ---------------------------------------------------------------------------

@router.get("/status")
async def studio_status():
    """Return configuration status for the Studio features."""
    from app.core.config import GROQ_API_KEY, GROQ_MODEL

    groq_configured = bool(
        GROQ_API_KEY and GROQ_API_KEY != "your_groq_api_key_here"
    )

    return {
        "groq_configured": groq_configured,
        "image_generation_configured": is_image_generation_configured(),
        "groq_model": GROQ_MODEL if groq_configured else None,
    }
