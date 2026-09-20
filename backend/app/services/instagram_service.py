"""
Instagram publishing service.

Flow:
  1. upload_image() — uploads local file bytes to whichever provider is
     configured via IMAGE_UPLOAD_PROVIDER env var ('imgbb' or 'supabase')
     and returns a fully public URL that Instagram's Graph API can fetch.

  2. create_media_container() — calls the Instagram Graph API to create a
     media container (returns a creation/container ID).

  3. publish_media_container() — calls the publish endpoint with the
     creation ID to make the post live.

  4. publish_instagram_post() — convenience wrapper that runs steps 2-3.

The service never logs or surfaces the raw access token to callers.
All Instagram API errors are mapped to user-friendly messages.
"""
from __future__ import annotations

import base64
import logging
import os
import uuid
from typing import Any, Dict, Optional, Tuple
from urllib.parse import urlparse

import httpx
from supabase import create_client

from app.repositories.instagram_accounts import InstagramAccount, get_by_user_id

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Config — read once at import time
# ---------------------------------------------------------------------------

# --- Supabase config (kept intact) ---
SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_ROLE_KEY: str = (
    os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    or os.getenv("SUPABASE_SECRET_KEY", "")
)
SUPABASE_PUBLISHABLE_KEY: str = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
SUPABASE_KEY: str = SUPABASE_SERVICE_ROLE_KEY or SUPABASE_PUBLISHABLE_KEY
SUPABASE_STORAGE_BUCKET: str = os.getenv("SUPABASE_STORAGE_BUCKET", "instagram-media")

# --- imgbb config ---
IMGBB_API_KEY: str = os.getenv("IMGBB_API_KEY", "")

# --- Provider selection ---
# Set IMAGE_UPLOAD_PROVIDER=imgbb  to use imgbb  (no Supabase bucket needed)
# Set IMAGE_UPLOAD_PROVIDER=supabase to use Supabase (default)
IMAGE_UPLOAD_PROVIDER: str = os.getenv("IMAGE_UPLOAD_PROVIDER", "supabase").lower().strip()

GRAPH_API_BASE = "https://graph.instagram.com/v21.0"
GRAPH_API_TIMEOUT = 30.0  # seconds
STORY_MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024


def is_instagram_configured(user_id: str | None = None) -> Dict[str, Any]:
    """Return a dict describing which credentials are set."""
    upload_configured = bool(IMGBB_API_KEY) if IMAGE_UPLOAD_PROVIDER == "imgbb" else bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)
    account = get_by_user_id(user_id) if user_id else None
    return {
        "configured": account is not None,
        "token_set": account is not None,
        "account_id_set": account is not None,
        "upload_provider": IMAGE_UPLOAD_PROVIDER,
        "upload_configured": upload_configured,
    }


# ---------------------------------------------------------------------------
# Image upload — imgbb (no storage account needed, just a free API key)
# ---------------------------------------------------------------------------

def upload_image_to_imgbb(
    file_bytes: bytes,
    original_filename: str,
) -> Tuple[str, str]:
    """
    Upload image bytes to imgbb and return (public_url, stored_filename).

    imgbb is free (get a key at https://api.imgbb.com).
    No bucket configuration required.
    Images can be set to auto-expire — we use 1 hour (3600 seconds) since
    Instagram fetches the image immediately during container creation.

    Raises RuntimeError on any failure.
    """
    if not IMGBB_API_KEY:
        raise RuntimeError(
            "IMGBB_API_KEY is not set in backend/.env. "
            "Get a free key at https://api.imgbb.com and add "
            "IMGBB_API_KEY=your_key to backend/.env."
        )

    ext = original_filename.rsplit(".", 1)[-1].lower() if "." in original_filename else "jpg"
    safe_ext = ext if ext in ("jpg", "jpeg", "png", "webp") else "jpg"
    stored_filename = f"ig-{uuid.uuid4().hex[:10]}.{safe_ext}"

    # imgbb expects base64-encoded image data
    image_b64 = base64.b64encode(file_bytes).decode("utf-8")

    try:
        with httpx.Client(timeout=30.0) as client:
            response = client.post(
                "https://api.imgbb.com/1/upload",
                data={
                    "key": IMGBB_API_KEY,
                    "image": image_b64,
                    "name": stored_filename,
                    "expiration": 3600,  # auto-delete after 1 hour (Instagram fetches it instantly)
                },
            )
    except httpx.TimeoutException:
        raise RuntimeError("imgbb upload timed out. Please try again.")
    except httpx.RequestError as exc:
        raise RuntimeError(f"Network error reaching imgbb: {exc}")

    try:
        body = response.json()
    except Exception:
        raise RuntimeError(f"imgbb returned an unreadable response (status {response.status_code}).")

    if not response.is_success or not body.get("success"):
        error_msg = body.get("error", {})
        if isinstance(error_msg, dict):
            error_msg = error_msg.get("message", "Unknown imgbb error")
        raise RuntimeError(f"imgbb upload failed: {error_msg}")

    public_url = body.get("data", {}).get("url", "")
    if not public_url:
        raise RuntimeError("imgbb upload succeeded but no URL was returned.")

    logger.info("Image uploaded to imgbb: %s (expires in 1 hour)", public_url)
    return public_url, stored_filename


# ---------------------------------------------------------------------------
# Image upload — Supabase Storage (kept intact)
# ---------------------------------------------------------------------------

def upload_image_to_supabase(
    file_bytes: bytes,
    original_filename: str,
    content_type: str,
) -> Tuple[str, str]:
    """
    Upload image bytes to Supabase Storage and return (public_url, stored_filename).

    Raises RuntimeError on any failure.
    """
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise RuntimeError(
            "Supabase is not configured. "
            "SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_SERVICE_ROLE_KEY) must be set in backend/.env."
        )

    # Build a unique, safe storage filename
    ext = original_filename.rsplit(".", 1)[-1].lower() if "." in original_filename else "jpg"
    safe_ext = ext if ext in ("jpg", "jpeg", "png", "webp") else "jpg"
    stored_filename = f"ig-{uuid.uuid4().hex[:12]}.{safe_ext}"

    try:
        client = create_client(SUPABASE_URL, SUPABASE_KEY)

        response = client.storage.from_(SUPABASE_STORAGE_BUCKET).upload(
            path=stored_filename,
            file=file_bytes,
            file_options={
                "content-type": content_type,
                "cache-control": "3600",
                "upsert": "false",
            },
        )

        # Build the public URL
        public_url = (
            client.storage.from_(SUPABASE_STORAGE_BUCKET)
            .get_public_url(stored_filename)
        )

    except Exception as exc:
        logger.error("Supabase upload failed: %s", exc)
        error_str = str(exc).lower()
        if "bucket" in error_str and ("not found" in error_str or "does not exist" in error_str):
            raise RuntimeError(
                f"Supabase Storage bucket '{SUPABASE_STORAGE_BUCKET}' not found. "
                "Please create a public bucket with that name in your Supabase dashboard."
            )
        if "row-level security" in error_str or "violates row-level security policy" in error_str:
            raise RuntimeError(
                f"Supabase RLS Policy error on '{SUPABASE_STORAGE_BUCKET}'. "
                "Either add SUPABASE_SERVICE_ROLE_KEY to backend/backend.env (recommended), "
                "or enable INSERT/SELECT policy for public on the bucket in Supabase Storage policies."
            )
        raise RuntimeError(f"Image upload failed: {exc}")

    if not public_url:
        raise RuntimeError("Image upload succeeded but no public URL was returned.")

    logger.info("Image uploaded to Supabase: %s", public_url)
    return public_url, stored_filename



# ---------------------------------------------------------------------------
# Unified upload dispatcher — picks provider from IMAGE_UPLOAD_PROVIDER env var
# ---------------------------------------------------------------------------

def upload_image(
    file_bytes: bytes,
    original_filename: str,
    content_type: str,
) -> Tuple[str, str]:
    """
    Upload an image using the configured provider.

    Provider is controlled by IMAGE_UPLOAD_PROVIDER in backend/.env:
      imgbb   — free, no bucket needed, just IMGBB_API_KEY
      supabase — requires SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and the
                 'instagram-media' bucket to exist and be public (default)

    Returns (public_url, stored_filename).
    Raises RuntimeError on any failure.
    """
    if IMAGE_UPLOAD_PROVIDER == "imgbb":
        logger.info("Using imgbb as image upload provider")
        return upload_image_to_imgbb(file_bytes, original_filename)
    else:
        logger.info("Using Supabase as image upload provider")
        return upload_image_to_supabase(file_bytes, original_filename, content_type)


# ---------------------------------------------------------------------------
# Instagram Graph API helpers
# ---------------------------------------------------------------------------

def _instagram_error_message(status_code: int, body: dict, access_token: str) -> str:
    """Convert a Graph API error response into a user-friendly message."""
    error = body.get("error", {})
    code = error.get("code", 0)
    message = error.get("message", "Unknown Instagram API error")

    if status_code == 401 or code in (190, 102):
        return (
            "Instagram authentication failed. "
            "Your access token may have expired. "
            "Please refresh it in your Meta developer portal."
        )
    if code == 32:
        return (
            "Instagram rate limit reached. "
            "Please wait a few minutes before posting again."
        )
    if code in (36000, 9007):
        return (
            "Instagram API error: This account may not have permission to publish posts. "
            "Make sure your Instagram account is a Business or Creator account "
            "connected to a Facebook Page."
        )
    if code == 352:
        return (
            "The image URL is not accessible by Instagram. "
            "Make sure the Supabase bucket is set to Public."
        )
    if "media" in message.lower() and "not found" in message.lower():
        return "The media container was not found. Please try again."

    # Sanitise — strip any token values that might appear in message
    safe_msg = message.replace(access_token, "[REDACTED]") if access_token else message
    return f"Instagram API error (code {code}): {safe_msg}"


def create_media_container(image_url: str, caption: str, account: InstagramAccount) -> str:
    """
    Step 1 of the Instagram publishing flow: create a media container.

    Returns the creation_id (container ID) as a string.
    Raises RuntimeError with a user-friendly message on any failure.
    """


    url = f"{GRAPH_API_BASE}/{account.instagram_business_id}/media"
    params = {
        "image_url": image_url,
        "caption": caption,
        "access_token": account.access_token,
    }

    try:
        with httpx.Client(timeout=GRAPH_API_TIMEOUT) as client:
            response = client.post(url, params=params)
    except httpx.TimeoutException:
        raise RuntimeError("Request to Instagram API timed out. Please try again.")
    except httpx.RequestError as exc:
        raise RuntimeError(f"Network error reaching Instagram API: {exc}")

    try:
        body = response.json()
    except Exception:
        raise RuntimeError(f"Instagram API returned an unreadable response (status {response.status_code}).")

    if not response.is_success:
        logger.error(
        "INSTAGRAM CREATE CONTAINER FAILED | status=%s | body=%s",
        response.status_code,
        body,
        )
        raise RuntimeError(
        f"Instagram API returned status {response.status_code}: "
        f"{body}"
        )

    creation_id = body.get("id")
    if not creation_id:
        raise RuntimeError("Instagram API did not return a media container ID.")



    logger.info("Instagram media container created: %s", creation_id)
    return str(creation_id)


def publish_media_container(creation_id: str, account: InstagramAccount) -> Dict[str, str]:
    """
    Step 2 of the Instagram publishing flow: publish the media container.

    Returns a dict with 'id' (post ID) on success.
    Raises RuntimeError with a user-friendly message on any failure.
    """
    url = f"{GRAPH_API_BASE}/{account.instagram_business_id}/media_publish"
    params = {
        "creation_id": creation_id,
        "access_token": account.access_token,
    }

    try:
        with httpx.Client(timeout=GRAPH_API_TIMEOUT) as client:
            response = client.post(url, params=params)
    except httpx.TimeoutException:
        raise RuntimeError("Request to Instagram API timed out during publishing. Please try again.")
    except httpx.RequestError as exc:
        raise RuntimeError(f"Network error while publishing to Instagram: {exc}")

    try:
        body = response.json()
    except Exception:
        raise RuntimeError(f"Instagram API returned an unreadable response (status {response.status_code}).")

    if not response.is_success:
        logger.error(
            "INSTAGRAM PUBLISH MEDIA CONTAINER FAILED | status=%s | body=%s",
            response.status_code,
            body,
        )

        raise RuntimeError(
        f"Instagram API returned status {response.status_code}: "
        f"{body}"
        )

    post_id = body.get("id")
    if not post_id:
        raise RuntimeError("Instagram API did not return a post ID.")

    logger.info("Instagram post published: %s", post_id)
    return {"id": str(post_id)}


def get_post_permalink(post_id: str, account: InstagramAccount) -> Optional[str]:
    """
    Optionally fetch the permalink for a published post.
    Returns None silently on failure (non-critical).
    """
    try:
        url = f"{GRAPH_API_BASE}/{post_id}"
        params = {
            "fields": "permalink",
            "access_token": account.access_token,
        }
        with httpx.Client(timeout=10.0) as client:
            response = client.get(url, params=params)
        if response.is_success:
            return response.json().get("permalink")
    except Exception:
        pass
    return None


def publish_instagram_post(image_url: str, caption: str, account: InstagramAccount) -> Dict[str, str]:
    """
    Convenience wrapper: create container → publish.
    Returns { post_id, permalink (if available) }.
    """
    creation_id = create_media_container(image_url, caption, account)
    result = publish_media_container(creation_id, account)
    post_id = result["id"]
    permalink = get_post_permalink(post_id, account)
    return {"post_id": post_id, "permalink": permalink or ""}


def validate_story_image_url(image_url: str) -> None:
    """Validate the public JPEG URL and size required by Instagram Stories."""
    parsed = urlparse(image_url)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("A valid public Story image URL is required.")
    if parsed.hostname in {"localhost", "127.0.0.1", "::1"}:
        raise ValueError("Story image URL must be publicly accessible.")

    try:
        with httpx.Client(timeout=GRAPH_API_TIMEOUT, follow_redirects=True) as client:
            response = client.head(image_url)
    except httpx.TimeoutException as exc:
        raise RuntimeError("Story image URL validation timed out. Please try again.") from exc
    except httpx.RequestError as exc:
        raise RuntimeError("Unable to access the Story image URL.") from exc

    if not response.is_success:
        raise ValueError("Story image URL is not publicly accessible.")

    content_type = response.headers.get("content-type", "").split(";", 1)[0].strip().lower()
    if content_type != "image/jpeg":
        raise ValueError("Story images must be JPEG files.")

    content_length = response.headers.get("content-length")
    if content_length is None:
        raise ValueError("Story image size could not be verified.")
    try:
        size_bytes = int(content_length)
    except ValueError as exc:
        raise ValueError("Story image size could not be verified.") from exc
    if size_bytes <= 0:
        raise ValueError("Story image cannot be empty.")
    if size_bytes > STORY_MAX_FILE_SIZE_BYTES:
        raise ValueError("Story images must be 8 MB or smaller.")


def create_story_media_container(image_url: str, account: InstagramAccount) -> str:
    """Create an Instagram Stories media container."""
    url = f"{GRAPH_API_BASE}/{account.instagram_business_id}/media"
    params = {
        "image_url": image_url,
        "media_type": "STORIES",
        "access_token": account.access_token,
    }

    try:
        with httpx.Client(timeout=GRAPH_API_TIMEOUT) as client:
            response = client.post(url, params=params)
    except httpx.TimeoutException as exc:
        raise RuntimeError("Request to Instagram API timed out. Please try again.") from exc
    except httpx.RequestError as exc:
        raise RuntimeError(f"Network error reaching Instagram API: {exc}") from exc

    try:
        body = response.json()
    except Exception as exc:
        raise RuntimeError(
            f"Instagram API returned an unreadable response (status {response.status_code})."
        ) from exc

    if not response.is_success:
        raise RuntimeError(f"Instagram API returned status {response.status_code}: {body}")

    creation_id = body.get("id")
    if not creation_id:
        raise RuntimeError("Instagram API did not return a Story media container ID.")
    return str(creation_id)


def publish_instagram_story(image_url: str, account: InstagramAccount) -> Dict[str, str]:
    """Validate, create, and publish an Instagram image Story."""
    validate_story_image_url(image_url)
    creation_id = create_story_media_container(image_url, account)
    result = publish_media_container(creation_id, account)
    return {"story_id": result["id"]}
