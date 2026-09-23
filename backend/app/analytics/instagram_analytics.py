"""Structured LLM classification for Instagram analytics events."""

from __future__ import annotations

import re
from difflib import SequenceMatcher

from pydantic import BaseModel, Field
from langchain_groq import ChatGroq

from app.analytics.enums import Intent, Sentiment
from app.core.config import GROQ_API_KEY, GROQ_CLASSIFIER_MODEL

SPAM_WINDOW_SECONDS = 5 * 60
SPAM_SIMILARITY_THRESHOLD = 0.85


class InstagramContentClassification(BaseModel):
    """AI labels persisted with an Instagram analytics event."""

    sentiment: Sentiment
    sentiment_confidence: float = Field(ge=0.0, le=1.0)
    intent: Intent


def classify_instagram_content(content: str) -> InstagramContentClassification:
    """Classify one piece of Instagram text with the classifier-only Groq model."""
    if not GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is required for Instagram analytics classification")

    classifier_llm = ChatGroq(
        api_key=GROQ_API_KEY,
        model=GROQ_CLASSIFIER_MODEL,
        temperature=0,
        max_tokens=512,
        timeout=10,
        max_retries=0,
    ).with_structured_output(InstagramContentClassification, method="json_schema")

    return classifier_llm.invoke(
        "Classify this Instagram message or comment. Return a JSON object with "
        "sentiment, sentiment_confidence between 0.0 and 1.0, and the closest intent.\n\n"
        f"Content: {content}"
    )


def normalize_spam_text(content: str) -> str:
    """Normalize message text for repetition and near-duplicate comparisons."""
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", "", content.casefold())).strip()


def compute_spam_score(
    content: str | None,
    intent: Intent | str | None,
    current_user_id: str | None,
    recent_messages: list[dict],
) -> float:
    """Compute a bounded spam score from repetition and cross-user blast signals."""
    if intent in (Intent.COMPLAINT, Intent.SUPPORT, "complaint", "support"):
        return 0.0
    if not content or not current_user_id:
        return 0.0

    normalized_content = normalize_spam_text(content)
    if not normalized_content:
        return 0.0

    comparable_messages = [
        message
        for message in recent_messages
        if message.get("direction") == "incoming"
        and message.get("content")
        and message.get("instagram_user_id")
    ]

    repeated_by_user = sum(
        1
        for message in comparable_messages
        if message["instagram_user_id"] == current_user_id
        and normalize_spam_text(message["content"]) == normalized_content
    )
    # A single prior identical message is already a repetition signal.
    repetition_signal = min(repeated_by_user / 3, 1)

    matching_users = {
        message["instagram_user_id"]
        for message in comparable_messages
        if SequenceMatcher(
            None,
            normalized_content,
            normalize_spam_text(message["content"]),
        ).ratio() >= SPAM_SIMILARITY_THRESHOLD
    }
    matching_users.add(current_user_id)
    blast_signal = min(max(len(matching_users) - 1, 0) / 4, 1)

    return round((repetition_signal * 0.55) + (blast_signal * 0.45), 4)
