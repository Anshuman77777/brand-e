"""
Pydantic schemas for the AI Content Studio endpoints.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Business Context
# ---------------------------------------------------------------------------

class BusinessContext(BaseModel):
    business_name: str = Field("", description="Name of the business")
    category: str = Field("", description="Business category / industry")
    product_service: str = Field("", description="Main product or service offered")
    description: str = Field("", description="Short description of the business")
    target_audience: str = Field("", description="Who the target audience is")
    location: str = Field("", description="Business location (city, country, or 'Online')")
    brand_tone: str = Field("Professional", description="Brand tone (e.g. casual, luxury, playful)")
    platform: str = Field("Instagram", description="Social media platform")
    marketing_objective: str = Field("", description="Primary marketing goal")


# ---------------------------------------------------------------------------
# Post Ideas
# ---------------------------------------------------------------------------

class PostIdea(BaseModel):
    title: str
    content_concept: str
    hook: str
    suggested_format: str
    target_audience: str
    marketing_objective: str
    cta: str
    why_it_works: str


class PostIdeasRequest(BaseModel):
    context: BusinessContext


class PostIdeasResponse(BaseModel):
    ideas: List[PostIdea]


# ---------------------------------------------------------------------------
# Caption
# ---------------------------------------------------------------------------

class CaptionRequest(BaseModel):
    context: BusinessContext
    idea_title: str = Field("", description="Title of the selected post idea")
    idea_concept: str = Field("", description="Content concept of the selected idea")
    idea_hook: str = Field("", description="Hook from the idea")
    regenerate: bool = False


class CaptionResponse(BaseModel):
    main_caption: str
    alternative_caption: str
    opening_hook: str
    cta: str


# ---------------------------------------------------------------------------
# Hashtags
# ---------------------------------------------------------------------------

class HashtagRequest(BaseModel):
    context: BusinessContext
    idea_title: str = Field("", description="Post idea title for context")
    idea_concept: str = Field("", description="Post idea concept for context")


class HashtagGroup(BaseModel):
    label: str
    hashtags: List[str]


class HashtagResponse(BaseModel):
    high_reach: List[str]
    niche: List[str]
    low_competition: List[str]
    location: List[str]


# ---------------------------------------------------------------------------
# Content Calendar
# ---------------------------------------------------------------------------

class CalendarRequest(BaseModel):
    context: BusinessContext
    days: int = Field(7, ge=7, le=30, description="Number of days: 7, 14, or 30")


class CalendarEntry(BaseModel):
    day: int
    date_label: str
    platform: str
    content_type: str
    topic: str
    hook: str
    caption: str
    hashtags: List[str]
    cta: str
    suggested_posting_time: str


class CalendarResponse(BaseModel):
    entries: List[CalendarEntry]


# ---------------------------------------------------------------------------
# Marketing Advice (AI Assistant)
# ---------------------------------------------------------------------------

class MarketingAdviceRequest(BaseModel):
    context: BusinessContext
    question: str = Field(..., min_length=1)


class MarketingAdviceResponse(BaseModel):
    answer: str


# ---------------------------------------------------------------------------
# Image Prompt
# ---------------------------------------------------------------------------

class ImagePromptRequest(BaseModel):
    context: BusinessContext
    idea_title: str = Field("", description="Post idea title")
    idea_concept: str = Field("", description="Post idea concept")
    platform: str = Field("Instagram Post", description="Target platform for the image")
    visual_style: str = Field("", description="Visual style preferences")


class ImagePromptResponse(BaseModel):
    image_prompt: str
    aspect_ratio: str
    style_notes: str
