from __future__ import annotations

from typing import Any, Dict, List, Optional

from app.schemas.intelligence import DailyIntelligenceMetrics, IntelligenceInsight


class IntelligenceEngine:
    """Convert verified metrics into deterministic, explainable intelligence insights."""

    _priority_order = {
        "HIGH": 0,
        "MEDIUM": 1,
        "LOW": 2,
        "OPPORTUNITY": 3,
    }

    def build_insights(self, metrics: DailyIntelligenceMetrics) -> List[IntelligenceInsight]:
        insights: List[IntelligenceInsight] = []

        catalogue = self._catalogue_opportunity(metrics)
        if catalogue is not None:
            insights.append(catalogue)

        identity_gap = self._instagram_identity_gap(metrics)
        if identity_gap is not None:
            insights.append(identity_gap)

        knowledge_gap = self._knowledge_gap(metrics)
        if knowledge_gap is not None:
            insights.append(knowledge_gap)

        prompt_gap = self._prompt_gap(metrics)
        if prompt_gap is not None:
            insights.append(prompt_gap)

        return sorted(
            insights,
            key=lambda insight: (
                self._priority_order.get(insight.priority, 99),
                insight.metric,
                insight.title,
            ),
        )

    def _catalogue_opportunity(self, metrics: DailyIntelligenceMetrics) -> Optional[IntelligenceInsight]:
        activity = metrics.products.recent_catalogue_activity
        if activity is None or not activity.available:
            return None

        payload = activity.value if isinstance(activity.value, dict) else {}
        if not payload.get("recent_activity_has_data"):
            return None

        created = int(payload.get("created_in_last_7_days") or 0)
        updated = int(payload.get("updated_in_last_7_days") or 0)
        if created == 0 and updated == 0:
            return None

        total_products = 0
        if metrics.products.total_products and metrics.products.total_products.available:
            total_products = int(metrics.products.total_products.value or 0)

        activity_total = created + updated
        title = "Catalogue activity indicates a recent content refresh"
        description = (
            "The catalogue has fresh product changes in the last seven days, which means there may be a good opportunity "
            "to review or expand relevant catalog content."
        )
        reason = (
            f"There were {created} new product(s) and {updated} update(s) in the last seven days within a catalogue of "
            f"{total_products} product(s)."
        )
        recommended_action = "Review recent product changes and identify whether additional items or category updates are needed."
        action = "audit_catalogue_updates"
        priority = "OPPORTUNITY"
        severity = "medium"
        metric = "recent_catalogue_activity"
        metric_label = "Recent catalogue activity"
        confidence = round(min(0.99, 0.55 + min(0.35, activity_total / max(total_products, 1) * 0.5)), 2)

        supporting_data = {
            "created_in_last_7_days": created,
            "updated_in_last_7_days": updated,
            "total_products": total_products,
            "newest_product_name": metrics.products.newest_product_name.value if metrics.products.newest_product_name and metrics.products.newest_product_name.available else None,
            "newest_product_at": metrics.products.newest_product_at.value if metrics.products.newest_product_at and metrics.products.newest_product_at.available else None,
        }

        return IntelligenceInsight(
            id="catalogue_opportunity",
            type="catalogue_opportunity",
            title=title,
            description=description,
            priority=priority,
            severity=severity,
            metric=metric,
            metric_label=metric_label,
            reason=reason,
            recommended_action=recommended_action,
            action=action,
            confidence=confidence,
            supporting_data=supporting_data,
        )

    def _instagram_identity_gap(self, metrics: DailyIntelligenceMetrics) -> Optional[IntelligenceInsight]:
        coverage = metrics.instagram.username_coverage
        count = metrics.instagram.instagram_user_count
        if coverage is None or count is None or not coverage.available or not count.available:
            return None

        user_count = int(count.value or 0)
        if user_count == 0:
            return None

        coverage_percent = float(coverage.value or 0.0)
        if coverage_percent >= 100:
            return None

        missing = max(user_count - round((coverage_percent / 100) * user_count), 0)
        priority = "HIGH" if coverage_percent <= 50 else "MEDIUM"
        severity = "high" if coverage_percent <= 50 else "medium"
        title = "Instagram user identity coverage is incomplete"
        description = (
            "Some Instagram profiles are known but missing username data, which limits confidence in identity matching and follow-up."
        )
        reason = (
            f"Only {coverage_percent}% of {user_count} known Instagram user(s) have a username recorded; "
            f"{missing} profile(s) are still missing identity data."
        )
        recommended_action = "Fill in missing Instagram usernames before running deeper identity-based actions or audience matching."
        action = "resolve_instagram_identity_gaps"
        metric = "username_coverage"
        metric_label = "Instagram username coverage"
        confidence = round(min(0.95, 0.6 + max(0.0, (100 - coverage_percent) / 100) * 0.35), 2)

        supporting_data = {
            "known_user_count": user_count,
            "username_coverage_percent": coverage_percent,
            "missing_username_count": missing,
        }

        return IntelligenceInsight(
            id="instagram_identity_gap",
            type="instagram_identity_gap",
            title=title,
            description=description,
            priority=priority,
            severity=severity,
            metric=metric,
            metric_label=metric_label,
            reason=reason,
            recommended_action=recommended_action,
            action=action,
            confidence=confidence,
            supporting_data=supporting_data,
        )

    def _knowledge_gap(self, metrics: DailyIntelligenceMetrics) -> Optional[IntelligenceInsight]:
        has_knowledge_base = metrics.knowledge.has_knowledge_base
        if has_knowledge_base is None or not has_knowledge_base.available:
            return None

        if bool(has_knowledge_base.value):
            return None

        document_count = 0
        if metrics.knowledge.document_count and metrics.knowledge.document_count.available:
            document_count = int(metrics.knowledge.document_count.value or 0)

        title = "Knowledge base is not populated"
        description = "The user does not currently have stored knowledge documents available for knowledge-grounded context."
        reason = (
            f"The knowledge base is empty according to the verified data; there are {document_count} document(s) available."
        )
        recommended_action = "Add core business knowledge documents before relying on knowledge-grounded workflows."
        action = "populate_knowledge_base"
        priority = "HIGH"
        severity = "high"
        metric = "has_knowledge_base"
        metric_label = "Knowledge base availability"
        confidence = 0.9

        supporting_data = {
            "document_count": document_count,
            "has_knowledge_base": False,
        }

        return IntelligenceInsight(
            id="knowledge_gap",
            type="knowledge_gap",
            title=title,
            description=description,
            priority=priority,
            severity=severity,
            metric=metric,
            metric_label=metric_label,
            reason=reason,
            recommended_action=recommended_action,
            action=action,
            confidence=confidence,
            supporting_data=supporting_data,
        )

    def _prompt_gap(self, metrics: DailyIntelligenceMetrics) -> Optional[IntelligenceInsight]:
        prompt_count = metrics.prompts.configured_prompt_count
        if prompt_count is None or not prompt_count.available:
            return None

        configured = int(prompt_count.value or 0)
        if configured >= 3:
            return None

        missing_fields = []
        for field_name, metric in {
            "system_prompt": metrics.prompts.has_system_prompt,
            "notify_prompt": metrics.prompts.has_notify_prompt,
            "about_me": metrics.prompts.has_about_me,
        }.items():
            if metric is not None and metric.available and not bool(metric.value):
                missing_fields.append(field_name)

        if not missing_fields:
            return None

        title = "Prompt configuration is incomplete"
        description = "Some business prompt fields are missing, which limits context available to downstream workflow execution."
        reason = (
            f"Only {configured} of 3 prompt field(s) are configured; missing: {', '.join(missing_fields)}."
        )
        recommended_action = "Complete the missing prompt fields so the business context is fully configured."
        action = "complete_prompt_configuration"
        priority = "MEDIUM"
        severity = "medium"
        metric = "configured_prompt_count"
        metric_label = "Configured prompt count"
        confidence = 0.8

        supporting_data = {
            "configured_prompt_count": configured,
            "missing_fields": missing_fields,
        }

        return IntelligenceInsight(
            id="prompt_configuration_gap",
            type="prompt_configuration_gap",
            title=title,
            description=description,
            priority=priority,
            severity=severity,
            metric=metric,
            metric_label=metric_label,
            reason=reason,
            recommended_action=recommended_action,
            action=action,
            confidence=confidence,
            supporting_data=supporting_data,
        )
