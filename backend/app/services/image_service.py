"""
Modular image generation service.

This service is intentionally provider-agnostic.  The `generate_marketing_image`
function raises NotImplementedError until a real provider is configured, which
the router converts into a clean 503 response.

To add a provider later, implement the function body and inject credentials
via environment variables — no other code needs to change.

Possible providers to plug in:
  - Stability AI (https://platform.stability.ai)
  - Replicate (https://replicate.com) — can run open-source models like SDXL
  - Together AI image endpoints
  - Local Stable Diffusion (e.g. via Automatic1111 API or ComfyUI)
  - Fal.ai (has a generous free tier)
"""
from __future__ import annotations

import os
from typing import Optional


IMAGE_PROVIDER = os.getenv("IMAGE_GENERATION_PROVIDER", "")  # e.g. "stability", "replicate"
IMAGE_API_KEY = os.getenv("IMAGE_GENERATION_API_KEY", "")


def is_image_generation_configured() -> bool:
    """Return True if an image generation provider is configured."""
    return bool(IMAGE_PROVIDER and IMAGE_API_KEY)


def generate_marketing_image(
    prompt: str,
    aspect_ratio: str = "1:1",
    provider: Optional[str] = None,
) -> bytes:
    """
    Generate a marketing image from a text prompt.

    Args:
        prompt:       The image generation prompt (from groq_service.generate_image_prompt).
        aspect_ratio: Target aspect ratio (e.g. "1:1", "9:16", "16:9").
        provider:     Override the default provider (optional).

    Returns:
        Raw image bytes (PNG or JPEG).

    Raises:
        NotImplementedError: When no provider is configured.
        RuntimeError:        On provider-level errors.
    """
    active_provider = provider or IMAGE_PROVIDER

    if not active_provider:
        raise NotImplementedError(
            "Image generation is not configured yet. "
            "Set IMAGE_GENERATION_PROVIDER and IMAGE_GENERATION_API_KEY "
            "in backend/.env to enable this feature. "
            "Supported providers: stability, replicate, fal"
        )

    # ------------------------------------------------------------------
    # Provider implementations — add new providers here
    # ------------------------------------------------------------------
    if active_provider == "stability":
        return _generate_stability(prompt, aspect_ratio)

    if active_provider == "replicate":
        return _generate_replicate(prompt, aspect_ratio)

    if active_provider == "fal":
        return _generate_fal(prompt, aspect_ratio)

    raise NotImplementedError(
        f"Unknown image generation provider: '{active_provider}'. "
        "Supported: stability, replicate, fal"
    )


# ---------------------------------------------------------------------------
# Provider implementations (stubs — implement when provider is configured)
# ---------------------------------------------------------------------------

def _generate_stability(prompt: str, aspect_ratio: str) -> bytes:
    """Stability AI image generation."""
    raise NotImplementedError(
        "Stability AI provider is not yet implemented. "
        "See https://platform.stability.ai/docs/api-reference"
    )


def _generate_replicate(prompt: str, aspect_ratio: str) -> bytes:
    """Replicate.com image generation (e.g. SDXL, Flux)."""
    raise NotImplementedError(
        "Replicate provider is not yet implemented. "
        "See https://replicate.com/docs/reference/http"
    )


def _generate_fal(prompt: str, aspect_ratio: str) -> bytes:
    """Fal.ai image generation (free tier available)."""
    raise NotImplementedError(
        "Fal.ai provider is not yet implemented. "
        "See https://fal.ai/models"
    )
