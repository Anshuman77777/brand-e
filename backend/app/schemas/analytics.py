"""
Pydantic schemas for Instagram Analytics & Content Intelligence endpoints.
"""
from __future__ import annotations

from typing import Any, Dict, List, Optional
from pydantic import BaseModel


# ---------------------------------------------------------------------------
# Sync
# ---------------------------------------------------------------------------

class SyncResponse(BaseModel):
    success: bool
    posts_synced: int
    posts_analyzed: int
    message: str


# ---------------------------------------------------------------------------
# Overview
# ---------------------------------------------------------------------------

class OverviewMetrics(BaseModel):
    total_reach: int
    total_impressions: int
    total_likes: int
    total_comments: int
    total_shares: int
    total_saves: int
    total_plays: int
    total_engagement: int
    avg_engagement_rate: float          # percentage
    post_count: int
    last_synced: Optional[str] = None   # ISO timestamp


# ---------------------------------------------------------------------------
# Posts
# ---------------------------------------------------------------------------

class PostInsightData(BaseModel):
    reach: Optional[int] = None
    impressions: Optional[int] = None
    likes: Optional[int] = None
    comments: Optional[int] = None
    shares: Optional[int] = None
    saves: Optional[int] = None
    plays: Optional[int] = None
    engagement: Optional[int] = None
    engagement_rate: Optional[float] = None


class PostData(BaseModel):
    id: str                             # Supabase row ID
    instagram_media_id: str
    media_type: Optional[str] = None
    caption: Optional[str] = None
    permalink: Optional[str] = None
    media_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    timestamp: Optional[str] = None
    category: Optional[str] = None
    insights: PostInsightData


class PostsResponse(BaseModel):
    posts: List[PostData]
    total: int


# ---------------------------------------------------------------------------
# Content type performance
# ---------------------------------------------------------------------------

class ContentTypeMetrics(BaseModel):
    media_type: str
    post_count: int
    avg_reach: float
    avg_impressions: float
    avg_likes: float
    avg_comments: float
    avg_saves: float
    avg_plays: float
    avg_engagement: float
    avg_engagement_rate: float


class ContentTypesResponse(BaseModel):
    content_types: List[ContentTypeMetrics]


# ---------------------------------------------------------------------------
# Category performance
# ---------------------------------------------------------------------------

class CategoryMetrics(BaseModel):
    category: str
    post_count: int
    avg_reach: float
    avg_engagement: float
    avg_engagement_rate: float
    avg_saves: float


class CategoryPerformanceResponse(BaseModel):
    categories: List[CategoryMetrics]


# ---------------------------------------------------------------------------
# AI Insights
# ---------------------------------------------------------------------------

class AIInsight(BaseModel):
    title: str
    description: str
    metric: Optional[str] = None        # e.g. "2.1× avg reach"
    category: Optional[str] = None      # Supporting data category


class ContentRecommendation(BaseModel):
    content_type: str                   # e.g. "Product Demonstration Reels"
    emoji: str
    reason: str
    metric_highlight: str               # e.g. "42% higher avg reach"
    suggested_format: str
    suggested_frequency: str
    example_idea: str


class InsightsResponse(BaseModel):
    insights: List[AIInsight]
    recommendations: List[ContentRecommendation]
    account_trend: str                  # e.g. "Your account trends toward educational Reels"
    data_summary: Dict[str, Any]        # Raw numbers that fed the AI


# ---------------------------------------------------------------------------
# Content ideas
# ---------------------------------------------------------------------------

class ContentIdea(BaseModel):
    title: str
    format: str
    hook: str
    concept: str
    suggested_caption: str
    cta: str
    hashtags: List[str]


class IdeasResponse(BaseModel):
    ideas: List[ContentIdea]
