"""
Instagram publishing router.

Endpoints:
    GET  /instagram/status         — check whether the user's account is connected
  POST /instagram/upload-image   — upload a local image to Supabase Storage → public URL
  POST /instagram/publish        — run the 2-step Instagram Graph API publish flow

All errors are returned as structured JSON with user-friendly detail messages.
Access tokens and stack traces are never included in responses.
"""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.core.auth import get_current_user_id
from app.repositories.instagram_accounts import get_by_user_id
from app.schemas.instagram import (
    ImageUploadResponse,
    InstagramPublishRequest,
    InstagramPublishResponse,
    InstagramStoryPublishRequest,
    InstagramStoryPublishResponse,
    InstagramStatusResponse,
)
from app.services.instagram_service import (
    IMAGE_UPLOAD_PROVIDER,
    is_instagram_configured,
    publish_instagram_post,
    publish_instagram_story,
    upload_image as upload_image_service,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/instagram", tags=["Instagram"])

# Supported MIME types
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}
MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024  # 8 MB (Instagram limit is ~8 MB for images)


# ---------------------------------------------------------------------------
# GET /instagram/status
# ---------------------------------------------------------------------------

@router.get("/status", response_model=InstagramStatusResponse)
async def instagram_status(user_id: str = Depends(get_current_user_id)):
    """Return whether the authenticated user has an Instagram account connected."""
    try:
        info = is_instagram_configured(user_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return InstagramStatusResponse(
        configured=info["configured"],
        token_set=info["token_set"],
        account_id_set=info["account_id_set"],
        upload_provider=info.get("upload_provider", "supabase"),
        upload_configured=info.get("upload_configured", True),
    )


# ---------------------------------------------------------------------------
# POST /instagram/upload-image
# ---------------------------------------------------------------------------

@router.post("/upload-image", response_model=ImageUploadResponse)
async def upload_instagram_image(file: UploadFile = File(...)):
    """
    Upload an image file to Supabase Storage or imgbb.
    Returns the public URL that can be passed to the Instagram publish endpoint.
    """
    # Validate content type
    content_type = file.content_type or ""
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{content_type}'. "
                "Please upload a JPG, PNG, or WEBP image."
            ),
        )

    # Read and validate file size
    file_bytes = await file.read()
    size_bytes = len(file_bytes)

    if size_bytes == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    if size_bytes > MAX_FILE_SIZE_BYTES:
        mb = size_bytes / (1024 * 1024)
        raise HTTPException(
            status_code=400,
            detail=(
                f"File is too large ({mb:.1f} MB). "
                "Instagram supports images up to 8 MB."
            ),
        )

    try:
        public_url, stored_filename = upload_image_service(
            file_bytes=file_bytes,
            original_filename=file.filename or "image.jpg",
            content_type=content_type,
        )
    except RuntimeError as exc:
        logger.error("Image upload error (%s): %s", IMAGE_UPLOAD_PROVIDER, exc)
        raise HTTPException(status_code=503, detail=str(exc))

    return ImageUploadResponse(
        public_url=public_url,
        filename=stored_filename,
        size_bytes=size_bytes,
    )



# ---------------------------------------------------------------------------
# POST /instagram/publish
# ---------------------------------------------------------------------------

@router.post("/publish", response_model=InstagramPublishResponse)
async def publish_to_instagram(
    payload: InstagramPublishRequest,
    user_id: str = Depends(get_current_user_id),
):
    """
    Publish a post to Instagram using the 2-step Graph API flow:
      1. Create media container
      2. Publish container

    The frontend sends { image_url, caption }.
    The backend resolves the authenticated user's Instagram account.
    """
    try:
        account = get_by_user_id(user_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    if not account:
        raise HTTPException(
            status_code=404,
            detail="No Instagram account is connected to this user.",
        )

    # Validate image URL
    if not payload.image_url or not payload.image_url.startswith("http"):
        raise HTTPException(
            status_code=400,
            detail="A valid public image URL is required. Please upload an image first.",
        )

    # Caption length limit (Instagram allows up to 2200 characters)
    if len(payload.caption) > 2200:
        raise HTTPException(
            status_code=400,
            detail="Caption is too long. Instagram captions must be 2200 characters or less.",
        )

    try:
        result = publish_instagram_post(
            image_url=payload.image_url,
            caption=payload.caption,
            account=account,
        )
    except RuntimeError as exc:
        logger.error("Instagram publish error: %s", exc)
        raise HTTPException(status_code=503, detail=str(exc))

    return InstagramPublishResponse(
        success=True,
        post_id=result.get("post_id"),
        permalink=result.get("permalink"),
        message="Your post has been published to Instagram successfully!",
    )


# ---------------------------------------------------------------------------
# POST /instagram/story/publish
# ---------------------------------------------------------------------------

@router.post("/story/publish", response_model=InstagramStoryPublishResponse)
async def publish_story_to_instagram(
    payload: InstagramStoryPublishRequest,
    user_id: str = Depends(get_current_user_id),
):
    """Publish a validated JPEG image as an Instagram Story."""
    try:
        account = get_by_user_id(user_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    if not account:
        raise HTTPException(
            status_code=404,
            detail="No Instagram account is connected to this user.",
        )

    try:
        result = publish_instagram_story(payload.image_url, account)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        logger.error("Instagram Story publish error: %s", exc)
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return InstagramStoryPublishResponse(
        success=True,
        story_id=result.get("story_id"),
        message="Your Story has been published to Instagram successfully!",
    )
