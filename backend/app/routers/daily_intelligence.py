from __future__ import annotations

import logging
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException

from app.core.auth import get_current_user_id
from app.schemas.intelligence import DailyIntelligenceMetrics, IntelligenceInsight
from app.services.daily_intelligence_ai import DailyIntelligenceAI, DailyIntelligenceRecommendation
from app.services.intelligence_engine import IntelligenceEngine
from app.services.intelligence_service import intelligence_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["daily-intelligence"])


@router.get("/daily-intelligence")
async def get_daily_intelligence(user_id: str = Depends(get_current_user_id)) -> Dict[str, Any]:
    """Return verified metrics, deterministic insights, and a Groq recommendation summary."""
    try:
        metrics = intelligence_service.get_user_daily_metrics(user_id)
    except Exception as exc:  # pragma: no cover - service-level failure is handled gracefully
        logger.exception("Daily intelligence aggregation failed for user %s", user_id)
        metrics = None

    if metrics is None:
        return {
            "metrics": None,
            "insights": [],
            "headline": "AI recommendation unavailable",
            "summary": "The verified runtime data for this user is currently unavailable.",
            "top_actions": [],
            "opportunities": [],
            "risks": [],
        }

    engine = IntelligenceEngine()
    try:
        insights = engine.build_insights(metrics)
    except Exception as exc:  # pragma: no cover - deterministic engine should be safe
        logger.exception("Daily intelligence insight generation failed for user %s", user_id)
        insights = []

    ai = DailyIntelligenceAI()
    try:
        recommendation = ai.build_recommendation(user_id, metrics, insights)
    except Exception:  # pragma: no cover - AI failure fallback handled inside service
        logger.exception("Daily intelligence AI recommendation failed for user %s", user_id)
        recommendation = DailyIntelligenceRecommendation(
            headline="AI recommendation unavailable",
            summary="Groq recommendation generation failed, so no AI summary was produced.",
            top_actions=[],
            opportunities=[],
            risks=[],
        )

    return {
        "metrics": metrics.model_dump(mode="json"),
        "insights": [insight.model_dump(mode="json") for insight in insights],
        "headline": recommendation.headline,
        "summary": recommendation.summary,
        "top_actions": [action.model_dump(mode="json") for action in recommendation.top_actions],
        "opportunities": [opportunity.model_dump(mode="json") for opportunity in recommendation.opportunities],
        "risks": [risk.model_dump(mode="json") for risk in recommendation.risks],
    }
