"""Pydantic schemas for AI-generated Instagram Stories."""
from typing import List

from pydantic import BaseModel, Field


class StoryRequest(BaseModel):
    product_id: str = Field(..., min_length=1, description="Product ID from the authenticated user's catalogue")
    goal: str = Field(..., min_length=1, max_length=300, description="Goal for the Story")
    tone: str = Field(..., min_length=1, max_length=100, description="Desired Story tone")
    image_url: str = Field(..., min_length=1, description="Public URL of the uploaded product image")


class StoryFrame(BaseModel):
    frame_number: int = Field(..., ge=1)
    headline: str
    body_text: str
    cta: str
    visual_direction: str
    image_prompt: str
    text_overlay_layout: str


class StoryResponse(BaseModel):
    story_title: str
    goal: str
    tone: str
    caption: str
    hashtags: List[str]
    trending_hashtags: List[str]
    trend_research_status: str
    trend_research_source: str
    frames: List[StoryFrame] = Field(..., min_length=1, max_length=5)
