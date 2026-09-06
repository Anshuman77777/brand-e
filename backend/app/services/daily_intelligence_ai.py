from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, ValidationError

from app.repositories import prompts as prompt_repo
from app.schemas.intelligence import DailyIntelligenceMetrics, IntelligenceInsight
from app.services import groq_service
from app.services.intelligence_engine import IntelligenceEngine

logger = logging.getLogger(__name__)


class TopAction(BaseModel):
    title: str
    priority: str
    reason: str
    recommended_action: str
    timeframe: str
    supporting_insight_ids: List[str]


class RecommendationOpportunity(BaseModel):
    title: str
    description: str
    insight_id: str
    priority: str


class RecommendationRisk(BaseModel):
    title: str
    description: str
    insight_id: str
    priority: str


class DailyIntelligenceRecommendation(BaseModel):
    headline: str = "AI recommendation unavailable"
    summary: str = "No recommendation generated because verified insight data was unavailable or the AI request failed."
    top_actions: List[TopAction] = Field(default_factory=list)
    opportunities: List[RecommendationOpportunity] = Field(default_factory=list)
    risks: List[RecommendationRisk] = Field(default_factory=list)


class DailyIntelligenceAI:
    def __init__(self) -> None:
        self.engine = IntelligenceEngine()

    def build_recommendation(
        self,
        user_id: str,
        metrics: DailyIntelligenceMetrics,
        insights: Optional[List[IntelligenceInsight]] = None,
    ) -> DailyIntelligenceRecommendation:
        available_insights = insights or self.engine.build_insights(metrics)
        if not available_insights:
            return DailyIntelligenceRecommendation(
                headline="AI recommendation unavailable",
                summary="No verified insights were available for recommendation generation.",
                top_actions=[],
                opportunities=[],
                risks=[],
            )

        try:
            prompt_config = prompt_repo.get_by_user_id(user_id) or None
        except Exception:
            prompt_config = None
        system_prompt = self._build_system_prompt(prompt_config)
        user_prompt = self._build_user_prompt(metrics, available_insights)

        try:
            raw = groq_service._call_groq(
                [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.35,
                max_tokens=1200,
            )
            parsed = self._parse_response(raw)
        except Exception as exc:
            logger.exception(
                "Groq recommendation generation failed for user %s; insight_count=%s",
                user_id,
                len(available_insights),
            )
            return DailyIntelligenceRecommendation(
                headline="AI recommendation unavailable",
                summary=f"Groq recommendation generation failed, so no AI summary was produced. Root cause: {exc}",
                top_actions=[],
                opportunities=[],
                risks=[],
            )

        recommendation = self._normalize_recommendation(parsed, available_insights)
        return recommendation

    def _build_system_prompt(self, prompt_config: Optional[Any]) -> str:
        brand_context = []
        if prompt_config is not None:
            if prompt_config.system_prompt:
                brand_context.append(f"System prompt: {prompt_config.system_prompt}")
            if prompt_config.notify_prompt:
                brand_context.append(f"Notify prompt: {prompt_config.notify_prompt}")
            if prompt_config.about_me:
                brand_context.append(f"About me: {prompt_config.about_me}")

        base = (
            "You are a business operations and marketing strategist. "
            "You MUST use only verified metrics and deterministic intelligence insights as the source of truth. "
            "Do not invent numbers. "
            "Do not invent revenue, conversion rates, engagement rates, leads, or customer data. "
            "You must not invent numbers or metrics. "
            "Use the deterministic insight priorities exactly as supplied. "
            "The final output must be valid JSON with exactly these keys: headline, summary, top_actions, opportunities, risks. "
            "A top action must include title, priority, reason, recommended_action, timeframe, supporting_insight_ids. "
            "The maximum number of top actions is 3. "
            "The maximum number of opportunities is 2. "
            "The maximum number of risks is 2. "
            "If there are not enough verified insights, return fewer items rather than generic advice."
        )

        if brand_context:
            return base + " " + " ".join(brand_context)
        return base

    def _build_user_prompt(self, metrics: DailyIntelligenceMetrics, insights: List[IntelligenceInsight]) -> str:
        insight_lines = []
        for insight in insights:
            insight_lines.append(
                json.dumps(
                    {
                        "id": insight.id,
                        "priority": insight.priority,
                        "type": insight.type,
                        "metric": insight.metric,
                        "title": insight.title,
                        "description": insight.description,
                        "reason": insight.reason,
                        "recommended_action": insight.recommended_action,
                        "supporting_data": insight.supporting_data,
                    },
                    ensure_ascii=True,
                )
            )

        return (
            "Use only the following verified metrics and deterministic insights. "
            "Do not invent numbers. "
            "Do not invent or estimate metrics. "
            "Do not create data that is not present. "
            "Do not modify the priorities generated by the deterministic engine. "
            "Only summarize and recommend actions using evidence from the supplied records.\n\n"
            f"Verified metrics:\n{json.dumps(self._serialize_metrics(metrics), indent=2, ensure_ascii=True)}\n\n"
            f"Deterministic insights:\n{chr(10).join(f'- {line}' for line in insight_lines)}\n\n"
            "Return JSON with fields: headline, summary, top_actions, opportunities, risks. "
            "top_actions is an array of at most 3 action objects. "
            "Each top_action must include: title, priority, reason, recommended_action, timeframe, supporting_insight_ids. "
            "Each opportunity and risk object should include title, description, insight_id, priority."
        )

    def _serialize_metrics(self, metrics: DailyIntelligenceMetrics) -> Dict[str, Any]:
        return {
            "user_id": metrics.user_id,
            "products": {
                "total_products": metrics.products.total_products.model_dump(mode="python"),
                "active_products": metrics.products.active_products.model_dump(mode="python"),
                "inactive_products": metrics.products.inactive_products.model_dump(mode="python"),
                "category_count": metrics.products.category_count.model_dump(mode="python"),
                "recent_catalogue_activity": metrics.products.recent_catalogue_activity.model_dump(mode="python"),
                "newest_product_name": metrics.products.newest_product_name.model_dump(mode="python") if metrics.products.newest_product_name else None,
                "newest_product_at": metrics.products.newest_product_at.model_dump(mode="python") if metrics.products.newest_product_at else None,
            },
            "instagram": {
                "connected_account_count": metrics.instagram.connected_account_count.model_dump(mode="python"),
                "instagram_user_count": metrics.instagram.instagram_user_count.model_dump(mode="python"),
                "username_coverage": metrics.instagram.username_coverage.model_dump(mode="python"),
                "user_identity_coverage": metrics.instagram.user_identity_coverage.model_dump(mode="python"),
            },
            "knowledge": {
                "document_count": metrics.knowledge.document_count.model_dump(mode="python"),
                "latest_document_at": metrics.knowledge.latest_document_at.model_dump(mode="python") if metrics.knowledge.latest_document_at else None,
                "has_knowledge_base": metrics.knowledge.has_knowledge_base.model_dump(mode="python"),
            },
            "prompts": {
                "configured_prompt_count": metrics.prompts.configured_prompt_count.model_dump(mode="python"),
                "has_system_prompt": metrics.prompts.has_system_prompt.model_dump(mode="python"),
                "has_notify_prompt": metrics.prompts.has_notify_prompt.model_dump(mode="python"),
                "has_about_me": metrics.prompts.has_about_me.model_dump(mode="python"),
            },
            "engagement": metrics.engagement.model_dump(mode="python"),
        }

    def _parse_response(self, raw_response: str) -> Dict[str, Any]:
        data = json.loads(raw_response)
        if not isinstance(data, dict):
            raise ValueError("AI response must be a JSON object.")
        return data

    def _normalize_recommendation(
        self,
        payload: Dict[str, Any],
        insights: List[IntelligenceInsight],
    ) -> DailyIntelligenceRecommendation:
        insight_ids = {insight.id for insight in insights}

        top_actions_raw = payload.get("top_actions") or []
        top_actions: List[TopAction] = []
        for item in top_actions_raw[:3]:
            if not isinstance(item, dict):
                continue
            supporting_ids = item.get("supporting_insight_ids") or []
            filtered = [value for value in supporting_ids if value in insight_ids]
            if filtered:
                support = filtered
            else:
                support = [item.get("supporting_insight_id")] if item.get("supporting_insight_id") in insight_ids else []
            action = TopAction(
                title=str(item.get("title") or "Action"),
                priority=str(item.get("priority") or "MEDIUM"),
                reason=str(item.get("reason") or "Verified insight supports this action."),
                recommended_action=str(item.get("recommended_action") or "Review the supporting insight."),
                timeframe=str(item.get("timeframe") or "This week"),
                supporting_insight_ids=support,
            )
            top_actions.append(action)

        opportunities = []
        for item in (payload.get("opportunities") or [])[:2]:
            if not isinstance(item, dict):
                continue
            insight_id = str(item.get("insight_id") or "")
            if insight_id and insight_id not in insight_ids:
                continue
            opportunities.append(
                RecommendationOpportunity(
                    title=str(item.get("title") or "Opportunity"),
                    description=str(item.get("description") or "Opportunity from verified insight."),
                    insight_id=insight_id,
                    priority=str(item.get("priority") or "MEDIUM"),
                )
            )

        risks = []
        for item in (payload.get("risks") or [])[:2]:
            if not isinstance(item, dict):
                continue
            insight_id = str(item.get("insight_id") or "")
            if insight_id and insight_id not in insight_ids:
                continue
            risks.append(
                RecommendationRisk(
                    title=str(item.get("title") or "Risk"),
                    description=str(item.get("description") or "Risk identified from verified insight."),
                    insight_id=insight_id,
                    priority=str(item.get("priority") or "MEDIUM"),
                )
            )

        return DailyIntelligenceRecommendation(
            headline=str(payload.get("headline") or "AI recommendation unavailable"),
            summary=str(payload.get("summary") or "Summary unavailable."),
            top_actions=top_actions,
            opportunities=opportunities,
            risks=risks,
        )
