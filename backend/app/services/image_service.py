"""
Modular AI image generation service.

Currently supports:
- Fal.ai

The service returns raw image bytes so it can be used by the existing
Brand-E backend without changing the rest of the application.
"""

from __future__ import annotations

import os
from typing import Optional
from urllib.request import urlopen

import fal_client


IMAGE_PROVIDER = os.getenv("IMAGE_GENERATION_PROVIDER", "").strip().lower()
IMAGE_API_KEY = os.getenv("IMAGE_GENERATION_API_KEY", "").strip()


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

    Returns:
        Raw image bytes.
    """

    active_provider = (
        provider or IMAGE_PROVIDER
    ).strip().lower()

    if not active_provider:
        raise RuntimeError(
            "Image generation is not configured. "
            "Set IMAGE_GENERATION_PROVIDER and "
            "IMAGE_GENERATION_API_KEY in backend.env."
        )

    if active_provider == "fal":
        return _generate_fal(prompt, aspect_ratio)

    if active_provider == "stability":
        raise NotImplementedError(
            "Stability AI provider is not implemented yet."
        )

    if active_provider == "replicate":
        raise NotImplementedError(
            "Replicate provider is not implemented yet."
        )

    raise NotImplementedError(
        f"Unknown image generation provider: '{active_provider}'. "
        "Supported providers: fal, stability, replicate."
    )


def _generate_fal(prompt: str, aspect_ratio: str) -> bytes:
    """
    Generate an image using Fal.ai and return the image as bytes.
    """

    if not IMAGE_API_KEY:
        raise RuntimeError(
            "IMAGE_GENERATION_API_KEY is missing from backend.env."
        )

    # fal_client reads FAL_KEY from the environment.
    os.environ["FAL_KEY"] = IMAGE_API_KEY

    # Convert Brand-E aspect ratios into dimensions supported by the model.
    size_map = {
        "1:1": "square_hd",
        "16:9": "landscape_16_9",
        "9:16": "portrait_16_9",
    }

    image_size = size_map.get(aspect_ratio, "square_hd")

    try:
        result = fal_client.subscribe(
            "fal-ai/flux/schnell",
            arguments={
                "prompt": prompt,
                "image_size": image_size,
                "num_images": 1,
            },
        )

    except Exception as exc:
        raise RuntimeError(
            f"Fal.ai image generation failed: {exc}"
        ) from exc

    try:
        images = result.get("images", [])

        if not images:
            raise RuntimeError(
                "Fal.ai returned no images."
            )

        image_url = images[0].get("url")

        if not image_url:
            raise RuntimeError(
                "Fal.ai returned an image without a URL."
            )

    except AttributeError as exc:
        raise RuntimeError(
            f"Unexpected Fal.ai response: {result}"
        ) from exc

    # Download the generated image.
    try:
        with urlopen(image_url, timeout=60) as response:
            image_bytes = response.read()

    except Exception as exc:
        raise RuntimeError(
            f"Could not download generated Fal.ai image: {exc}"
        ) from exc

    if not image_bytes:
        raise RuntimeError(
            "Fal.ai generated an empty image."
        )

    return image_bytes