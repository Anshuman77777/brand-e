"""Strict values stored for Instagram analytics classifications."""

from enum import Enum


class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class Intent(str, Enum):
    INQUIRY = "inquiry"
    PURCHASE_INTENT = "purchase_intent"
    PRICING = "pricing"
    PRODUCT_QUESTION = "product_question"
    AVAILABILITY = "availability"
    SUPPORT = "support"
    COMPLAINT = "complaint"
    FEEDBACK = "feedback"
    GREETING = "greeting"
    OTHER = "other"
