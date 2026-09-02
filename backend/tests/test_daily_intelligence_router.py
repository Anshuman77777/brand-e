from fastapi.testclient import TestClient

from app.core import auth
from app.main import app
from app.schemas.intelligence import (
    DailyIntelligenceMetrics,
    EngagementSignals,
    InstagramSignals,
    KnowledgeSignals,
    ProductSignals,
    PromptSignals,
    VerifiedMetric,
)
from app.services.daily_intelligence_ai import (
    DailyIntelligenceRecommendation,
    RecommendationOpportunity,
    RecommendationRisk,
    TopAction,
)


def _metrics():
    return DailyIntelligenceMetrics(
        user_id="user-123",
        products=ProductSignals(
            total_products=VerifiedMetric(available=True, value=7, source_table="products", source_fields=["id"], description="Total"),
            active_products=VerifiedMetric(available=True, value=5, source_table="products", source_fields=["is_active"], description="Active"),
            inactive_products=VerifiedMetric(available=True, value=2, source_table="products", source_fields=["is_active"], description="Inactive"),
            category_count=VerifiedMetric(available=True, value=3, source_table="product_categories", source_fields=["id"], description="Categories"),
            recent_catalogue_activity=VerifiedMetric(available=True, value={"created_in_last_7_days": 2, "updated_in_last_7_days": 1, "recent_activity_has_data": True}, source_table="products", source_fields=["created_at", "updated_at"], description="Recent"),
            newest_product_at=VerifiedMetric(available=True, value="2026-08-20T10:00:00+00:00", source_table="products", source_fields=["created_at"], description="Newest product"),
            newest_product_name=VerifiedMetric(available=True, value="Summer Set", source_table="products", source_fields=["name"], description="Newest product name"),
        ),
        instagram=InstagramSignals(
            connected_account_count=VerifiedMetric(available=True, value=1, source_table="instagram_accounts", source_fields=["id"], description="Accounts"),
            instagram_user_count=VerifiedMetric(available=True, value=2, source_table="instagram_users", source_fields=["id"], description="Instagram users"),
            username_coverage=VerifiedMetric(available=True, value=50.0, source_table="instagram_users", source_fields=["username"], description="Coverage"),
            user_identity_coverage=VerifiedMetric(available=True, value={"known_user_count": 1, "missing_username_count": 1, "username_coverage_percent": 50.0}, source_table="instagram_users", source_fields=["username"], description="Coverage detail"),
        ),
        knowledge=KnowledgeSignals(
            document_count=VerifiedMetric(available=True, value=0, source_table="knowledge_documents", source_fields=["id"], description="Docs"),
            latest_document_at=None,
            has_knowledge_base=VerifiedMetric(available=True, value=False, source_table="knowledge_documents", source_fields=["id"], description="Has docs"),
        ),
        prompts=PromptSignals(
            configured_prompt_count=VerifiedMetric(available=True, value=1, source_table="prompts", source_fields=["system_prompt"], description="Configured prompts"),
            has_system_prompt=VerifiedMetric(available=True, value=False, source_table="prompts", source_fields=["system_prompt"], description="System prompt"),
            has_notify_prompt=VerifiedMetric(available=True, value=True, source_table="prompts", source_fields=["notify_prompt"], description="Notify prompt"),
            has_about_me=VerifiedMetric(available=True, value=False, source_table="prompts", source_fields=["about_me"], description="About me"),
        ),
        engagement=EngagementSignals(available=VerifiedMetric(available=False, value=None, source_table="none", source_fields=[], description="Unavailable")),
    )


def test_daily_intelligence_endpoint_returns_structured_response(monkeypatch):
    metrics = _metrics()
    insights = [
        {
            "id": "instagram_identity_gap",
            "type": "instagram_identity_gap",
            "title": "Identity gap",
            "description": "Username coverage is incomplete",
            "priority": "HIGH",
            "severity": "high",
            "metric": "username_coverage",
            "metric_label": "Instagram username coverage",
            "reason": "Only 50% of users have usernames",
            "recommended_action": "Add missing usernames",
            "action": "resolve_instagram_identity_gaps",
            "confidence": 0.9,
            "supporting_data": {"missing_username_count": 1},
        },
    ]
    recommendation = DailyIntelligenceRecommendation(
        headline="Priority actions",
        summary="Resolve the identity gap first.",
        top_actions=[
            TopAction(
                title="Resolve identity coverage",
                priority="HIGH",
                reason="Username coverage is incomplete.",
                recommended_action="Add missing usernames.",
                timeframe="This week",
                supporting_insight_ids=["instagram_identity_gap"],
            )
        ],
        opportunities=[
            RecommendationOpportunity(
                title="Catalogue refresh",
                description="Fresh catalogue activity is available.",
                insight_id="catalogue_opportunity",
                priority="OPPORTUNITY",
            )
        ],
        risks=[
            RecommendationRisk(
                title="Knowledge gap",
                description="Knowledge base is empty.",
                insight_id="knowledge_gap",
                priority="HIGH",
            )
        ],
    )

    app.dependency_overrides[auth.get_current_user_id] = lambda: "user-123"
    monkeypatch.setattr("app.routers.daily_intelligence.intelligence_service.get_user_daily_metrics", lambda user_id: metrics)
    monkeypatch.setattr("app.routers.daily_intelligence.IntelligenceEngine.build_insights", lambda self, current_metrics: [type("Insight", (), {"model_dump": lambda self, mode="json": insights[0]})()])
    monkeypatch.setattr("app.routers.daily_intelligence.DailyIntelligenceAI.build_recommendation", lambda self, user_id, current_metrics, current_insights: recommendation)

    client = TestClient(app)
    response = client.get("/api/daily-intelligence", headers={"Authorization": "Bearer test-token"})

    assert response.status_code == 200
    payload = response.json()
    assert payload["metrics"]["user_id"] == "user-123"
    assert payload["headline"] == "Priority actions"
    assert payload["top_actions"][0]["priority"] == "HIGH"
    assert payload["insights"][0]["id"] == "instagram_identity_gap"

    app.dependency_overrides.clear()


def test_daily_intelligence_endpoint_handles_service_errors(monkeypatch):
    app.dependency_overrides[auth.get_current_user_id] = lambda: "user-123"
    monkeypatch.setattr("app.routers.daily_intelligence.intelligence_service.get_user_daily_metrics", lambda user_id: (_ for _ in ()).throw(RuntimeError("Supabase unavailable")))

    client = TestClient(app)
    response = client.get("/api/daily-intelligence", headers={"Authorization": "Bearer test-token"})

    assert response.status_code == 200
    payload = response.json()
    assert payload["headline"] == "AI recommendation unavailable"
    assert payload["insights"] == []
    assert payload["top_actions"] == []

    app.dependency_overrides.clear()
