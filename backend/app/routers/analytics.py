"""
Instagram Analytics & Content Intelligence router.

Endpoints:
    POST /analytics/sync            — sync latest Instagram data to Supabase
    GET  /analytics/overview        — aggregated metric totals
    GET  /analytics/posts           — posts with per-post metrics and categories
    GET  /analytics/content-types   — performance broken down by media type
    GET  /analytics/insights        — AI insights + recommendations
    POST /analytics/ideas           — generate content ideas
"""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.auth import get_current_user_id
from app.schemas.analytics import (
    CategoryPerformanceResponse,
    ContentTypesResponse,
    IdeasResponse,
    InsightsResponse,
    OverviewMetrics,
    PostsResponse,
    SyncResponse,
)
from app.services.analytics_service import (
    generate_ai_insights,
    generate_content_ideas,
    get_category_performance,
    get_content_type_performance,
    get_overview,
    get_posts_with_metrics,
    sync_instagram_data,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


# ---------------------------------------------------------------------------
# POST /analytics/sync
# ---------------------------------------------------------------------------

@router.post("/sync", response_model=SyncResponse)
async def sync_analytics(user_id: str = Depends(get_current_user_id)):
    """
    Fetch the latest Instagram media + insights and store them in Supabase.
    Also runs AI categorization on any new posts.
    Safe to call repeatedly — uses upsert so no duplicates are created.
    """
    try:
        posts_synced, posts_analyzed = sync_instagram_data(user_id)
    except RuntimeError as exc:
        logger.error("Analytics sync error for user %s: %s", user_id, exc)
        raise HTTPException(status_code=503, detail=str(exc))

    return SyncResponse(
        success=True,
        posts_synced=posts_synced,
        posts_analyzed=posts_analyzed,
        message=(
            f"Synced {posts_synced} posts and analysed {posts_analyzed} with AI."
            if posts_synced > 0
            else "No new posts found. Your data is up to date."
        ),
    )


# ---------------------------------------------------------------------------
# GET /analytics/overview
# ---------------------------------------------------------------------------

@router.get("/overview", response_model=OverviewMetrics)
async def analytics_overview(user_id: str = Depends(get_current_user_id)):
    """Return aggregated totals across all synced posts."""
    try:
        data = get_overview(user_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    return OverviewMetrics(**data)


# ---------------------------------------------------------------------------
# GET /analytics/posts
# ---------------------------------------------------------------------------

@router.get("/posts", response_model=PostsResponse)
async def analytics_posts(
    limit: int = Query(default=50, ge=1, le=100),
    user_id: str = Depends(get_current_user_id),
):
    """Return all synced posts with their metrics and AI categories."""
    try:
        posts = get_posts_with_metrics(user_id, limit=limit)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    from app.schemas.analytics import PostData, PostInsightData

    post_models = []
    for p in posts:
        ins = p.get("insights", {})
        post_models.append(
            PostData(
                id=p["id"],
                instagram_media_id=p["instagram_media_id"],
                media_type=p.get("media_type"),
                caption=p.get("caption"),
                permalink=p.get("permalink"),
                media_url=p.get("media_url"),
                thumbnail_url=p.get("thumbnail_url"),
                timestamp=p.get("timestamp"),
                category=p.get("category"),
                insights=PostInsightData(**ins),
            )
        )

    return PostsResponse(posts=post_models, total=len(post_models))


# ---------------------------------------------------------------------------
# GET /analytics/content-types
# ---------------------------------------------------------------------------

@router.get("/content-types", response_model=ContentTypesResponse)
async def analytics_content_types(user_id: str = Depends(get_current_user_id)):
    """Return performance metrics grouped by content type (IMAGE / VIDEO / CAROUSEL)."""
    try:
        types_data = get_content_type_performance(user_id)
        categories_data = get_category_performance(user_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    from app.schemas.analytics import ContentTypeMetrics

    type_models = [ContentTypeMetrics(**t) for t in types_data]

    # Also attach category performance in extra field — return combined
    return ContentTypesResponse(content_types=type_models)


# ---------------------------------------------------------------------------
# GET /analytics/insights
# ---------------------------------------------------------------------------

@router.get("/insights", response_model=InsightsResponse)
async def analytics_insights(user_id: str = Depends(get_current_user_id)):
    """
    Generate (or retrieve cached) AI insights and recommendations.
    Uses real aggregated numbers from stored data — never fabricates statistics.
    """
    try:
        data = generate_ai_insights(user_id)
    except RuntimeError as exc:
        logger.error("Insights generation error for user %s: %s", user_id, exc)
        raise HTTPException(status_code=503, detail=str(exc))

    from app.schemas.analytics import AIInsight, ContentRecommendation

    insights_models = [
        AIInsight(
            title=i.get("title", ""),
            description=i.get("description", ""),
            metric=i.get("metric"),
            category=i.get("category"),
        )
        for i in (data.get("insights") or [])
    ]

    rec_models = [
        ContentRecommendation(
            content_type=r.get("content_type", ""),
            emoji=r.get("emoji", "📊"),
            reason=r.get("reason", ""),
            metric_highlight=r.get("metric_highlight", ""),
            suggested_format=r.get("suggested_format", ""),
            suggested_frequency=r.get("suggested_frequency", ""),
            example_idea=r.get("example_idea", ""),
        )
        for r in (data.get("recommendations") or [])
    ]

    return InsightsResponse(
        insights=insights_models,
        recommendations=rec_models,
        account_trend=data.get("account_trend", ""),
        data_summary=data.get("data_summary", {}),
    )


# ---------------------------------------------------------------------------
# POST /analytics/ideas
# ---------------------------------------------------------------------------

@router.post("/ideas", response_model=IdeasResponse)
async def analytics_ideas(user_id: str = Depends(get_current_user_id)):
    """
    Generate content ideas based on the account's historical performance patterns
    and brand profile.
    """
    try:
        ideas = generate_content_ideas(user_id)
    except RuntimeError as exc:
        logger.error("Content ideas generation error for user %s: %s", user_id, exc)
        raise HTTPException(status_code=503, detail=str(exc))

    from app.schemas.analytics import ContentIdea

    idea_models = [
        ContentIdea(
            title=i.get("title", ""),
            format=i.get("format", "Post"),
            hook=i.get("hook", ""),
            concept=i.get("concept", ""),
            suggested_caption=i.get("suggested_caption", ""),
            cta=i.get("cta", ""),
            hashtags=i.get("hashtags", []),
        )
        for i in ideas
    ]

    return IdeasResponse(ideas=idea_models)
