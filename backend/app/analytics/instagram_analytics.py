"""Structured LLM classification for Instagram analytics events."""

from __future__ import annotations

from pydantic import BaseModel, Field
from langchain_groq import ChatGroq

from app.analytics.enums import Intent, Sentiment
from app.core.config import GROQ_API_KEY, GROQ_CLASSIFIER_MODEL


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
