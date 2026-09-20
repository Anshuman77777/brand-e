"""
Pydantic schemas for the Instagram publishing endpoints.
"""
from typing import Optional
from pydantic import BaseModel, Field


class ImageUploadResponse(BaseModel):
    public_url: str
    filename: str
    size_bytes: int


class InstagramPublishRequest(BaseModel):
    image_url: str = Field(..., description="Publicly accessible image URL")
    caption: str = Field(default="", description="Post caption including hashtags")


class InstagramStoryPublishRequest(BaseModel):
    image_url: str = Field(..., min_length=1, description="Publicly accessible JPEG Story image URL")


class InstagramPublishResponse(BaseModel):
    success: bool
    post_id: Optional[str] = None
    permalink: Optional[str] = None
    message: str


class InstagramStoryPublishResponse(BaseModel):
    success: bool
    story_id: Optional[str] = None
    message: str


class InstagramStatusResponse(BaseModel):
    configured: bool
    account_id_set: bool
    token_set: bool
    upload_provider: Optional[str] = "supabase"
    upload_configured: Optional[bool] = True

