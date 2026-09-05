import json

from app.schemas.intelligence import (
    DailyIntelligenceMetrics,
    EngagementSignals,
    InstagramSignals,
    KnowledgeSignals,
    ProductSignals,
    PromptSignals,
    VerifiedMetric,
)
from app.services.daily_intelligence_ai import DailyIntelligenceAI
from app.services.intelligence_engine import IntelligenceEngine


def _metrics():
    return DailyIntelligenceMetrics(
        user_id="user-123",
        products=ProductSignals(
            total_products=VerifiedMetric(available=True, value=7, source_table="products", source_fields=["id"], description="Total products"),
            active_products=VerifiedMetric(available=True, value=5, source_table="products", source_fields=["is_active"], description="Active products"),
            inactive_products=VerifiedMetric(available=True, value=2, source_table="products", source_fields=["is_active"], description="Inactive products"),
            category_count=VerifiedMetric(available=True, value=3, source_table="product_categories", source_fields=["id"], description="Categories"),
            recent_catalogue_activity=VerifiedMetric(
                available=True,
                value={"created_in_last_7_days": 2, "updated_in_last_7_days": 1, "recent_activity_has_data": True},
                source_table="products",
                source_fields=["created_at", "updated_at"],
                description="Recent activity",
                trend_window_days=7,
            ),
            newest_product_at=VerifiedMetric(available=True, value="2026-08-20T10:00:00+00:00", source_table="products", source_fields=["created_at"], description="Newest product"),
            newest_product_name=VerifiedMetric(available=True, value="Summer Set", source_table="products", source_fields=["name"], description="Newest product name"),
        ),
        instagram=InstagramSignals(
            connected_account_count=VerifiedMetric(available=True, value=1, source_table="instagram_accounts", source_fields=["id"], description="Accounts"),
            instagram_user_count=VerifiedMetric(available=True, value=2, source_table="instagram_users", source_fields=["id"], description="Instagram users"),
            username_coverage=VerifiedMetric(available=True, value=50.0, source_table="instagram_users", source_fields=["username"], description="Coverage"),
            user_identity_coverage=VerifiedMetric(
                available=True,
                value={"known_user_count": 1, "missing_username_count": 1, "username_coverage_percent": 50.0},
                source_table="instagram_users",
                source_fields=["username"],
                description="Coverage detail",
            ),
        ),
        knowledge=KnowledgeSignals(
            document_count=VerifiedMetric(available=True, value=0, source_table="knowledge_documents", source_fields=["id"], description="Docs"),
            latest_document_at=None,
            has_knowledge_base=VerifiedMetric(available=True, value=False, source_table="knowledge_documents", source_fields=["id"], description="Has docs"),
        ),
        prompts=PromptSignals(
            configured_prompt_count=VerifiedMetric(available=True, value=1, source_table="prompts", source_fields=["system_prompt", "notify_prompt", "about_me"], description="Configured prompts"),
            has_system_prompt=VerifiedMetric(available=True, value=False, source_table="prompts", source_fields=["system_prompt"], description="System prompt present"),
            has_notify_prompt=VerifiedMetric(available=True, value=True, source_table="prompts", source_fields=["notify_prompt"], description="Notify prompt present"),
            has_about_me=VerifiedMetric(available=True, value=False, source_table="prompts", source_fields=["about_me"], description="About me present"),
        ),
        engagement=EngagementSignals(available=VerifiedMetric(available=False, value=None, source_table="none", source_fields=[], description="Unavailable")),
    )


def test_generates_valid_structured_recommendation(monkeypatch):
    metrics = _metrics()
    insights = IntelligenceEngine().build_insights(metrics)
    captured = {}

    def fake_groq(messages, **kwargs):
        captured["messages"] = messages
        return json.dumps(
            {
                "headline": "Priority actions for the next 7 days",
                "summary": "Use verified insights to resolve identity gaps and knowledge gaps first.",
                "top_actions": [
                    {
                        "title": "Resolve identity coverage",
                        "priority": "HIGH",
                        "reason": "Username coverage is incomplete.",
                        "recommended_action": "Add missing Instagram usernames.",
                        "timeframe": "This week",
                        "supporting_insight_ids": ["instagram_identity_gap"],
                    },
                    {
                        "title": "Fill knowledge base",
                        "priority": "HIGH",
                        "reason": "Knowledge base is empty.",
                        "recommended_action": "Upload business documents.",
                        "timeframe": "This week",
                        "supporting_insight_ids": ["knowledge_gap"],
                    },
                    {
                        "title": "Audit catalogue refresh",
                        "priority": "OPPORTUNITY",
                        "reason": "Catalogue activity has recent changes.",
                        "recommended_action": "Review product refresh opportunities.",
                        "timeframe": "Next 14 days",
                        "supporting_insight_ids": ["catalogue_opportunity"],
                    },
                ],
                "opportunities": [{"title": "Catalogue refresh", "description": "Fresh catalogue activity is present.", "insight_id": "catalogue_opportunity", "priority": "OPPORTUNITY"}],
                "risks": [{"title": "Knowledge gap", "description": "Knowledge base is empty.", "insight_id": "knowledge_gap", "priority": "HIGH"}],
            }
        )

    monkeypatch.setattr("app.services.daily_intelligence_ai.groq_service._call_groq", fake_groq)

    recommendation = DailyIntelligenceAI().build_recommendation("user-123", metrics, insights)

    assert recommendation.headline == "Priority actions for the next 7 days"
    assert len(recommendation.top_actions) <= 3
    assert all(action.priority in {"HIGH", "MEDIUM", "LOW", "OPPORTUNITY"} for action in recommendation.top_actions)
    assert recommendation.top_actions[0].supporting_insight_ids == ["instagram_identity_gap"]
    assert "Do not invent numbers" in captured["messages"][1]["content"]
    assert "revenue" not in captured["messages"][1]["content"].lower()


def test_handles_groq_failure_gracefully(monkeypatch):
    metrics = _metrics()
    insights = IntelligenceEngine().build_insights(metrics)

    def fake_error(*args, **kwargs):
        raise RuntimeError("Groq unavailable")

    monkeypatch.setattr("app.services.daily_intelligence_ai.groq_service._call_groq", fake_error)

    recommendation = DailyIntelligenceAI().build_recommendation("user-123", metrics, insights)

    assert recommendation.headline == "AI recommendation unavailable"
    assert recommendation.top_actions == []
    assert recommendation.opportunities == []
    assert recommendation.risks == []


def test_preserves_deterministic_insight_ids_in_actions(monkeypatch):
    metrics = _metrics()
    insights = IntelligenceEngine().build_insights(metrics)

    def fake_groq(messages, **kwargs):
        return json.dumps(
            {
                "headline": "Keep momentum",
                "summary": "The deterministic insight IDs should be preserved exactly.",
                "top_actions": [
                    {
                        "title": "Resolve coverage",
                        "priority": "HIGH",
                        "reason": "Identity data is incomplete.",
                        "recommended_action": "Update Instagram username coverage.",
                        "timeframe": "This week",
                        "supporting_insight_ids": ["instagram_identity_gap"],
                    }
                ],
                "opportunities": [],
                "risks": [],
            }
        )

    monkeypatch.setattr("app.services.daily_intelligence_ai.groq_service._call_groq", fake_groq)

    recommendation = DailyIntelligenceAI().build_recommendation("user-123", metrics, insights)
    assert recommendation.top_actions[0].supporting_insight_ids == ["instagram_identity_gap"]
    assert recommendation.top_actions[0].priority == "HIGH"
