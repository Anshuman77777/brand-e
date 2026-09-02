from app.schemas.intelligence import (
    DailyIntelligenceMetrics,
    EngagementSignals,
    InstagramSignals,
    KnowledgeSignals,
    ProductSignals,
    PromptSignals,
    VerifiedMetric,
)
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
                value={
                    "created_in_last_7_days": 2,
                    "updated_in_last_7_days": 1,
                    "recent_activity_has_data": True,
                },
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


def test_builds_prioritized_insights_from_verified_metrics():
    insights = IntelligenceEngine().build_insights(_metrics())

    insight_types = {insight.type for insight in insights}
    assert "catalogue_opportunity" in insight_types
    assert "instagram_identity_gap" in insight_types
    assert "knowledge_gap" in insight_types

    catalogue = next(item for item in insights if item.type == "catalogue_opportunity")
    assert catalogue.priority == "OPPORTUNITY"
    assert catalogue.metric == "recent_catalogue_activity"

    identity_gap = next(item for item in insights if item.type == "instagram_identity_gap")
    assert identity_gap.priority == "HIGH"
    assert identity_gap.metric == "username_coverage"


def test_omits_insights_when_source_data_is_not_available():
    metrics = _metrics()
    metrics.products.recent_catalogue_activity = VerifiedMetric(
        available=False,
        value=None,
        source_table="products",
        source_fields=["created_at", "updated_at"],
        description="Not available",
    )
    insights = IntelligenceEngine().build_insights(metrics)

    assert all(item.type != "catalogue_opportunity" for item in insights)


def test_insight_ids_are_deterministic_and_explainable():
    first = IntelligenceEngine().build_insights(_metrics())
    second = IntelligenceEngine().build_insights(_metrics())

    assert [item.id for item in first] == [item.id for item in second]
    assert first[0].reason
    assert first[0].recommended_action
