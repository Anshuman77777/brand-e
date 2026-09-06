from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Any, Iterable, Optional

from supabase import Client, create_client

from app.schemas.intelligence import (
    DailyIntelligenceMetrics,
    EngagementSignals,
    InstagramSignals,
    KnowledgeSignals,
    ProductSignals,
    PromptSignals,
    VerifiedMetric,
)


def _parse_datetime(value: Any) -> Optional[datetime]:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.astimezone(timezone.utc) if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return None
        try:
            return datetime.fromisoformat(text.replace("Z", "+00:00")).astimezone(timezone.utc)
        except ValueError:
            return None
    return None


def _safe_int(value: Any) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return 0


class IntelligenceService:
    def __init__(self) -> None:
        self.client: Client = self._get_client()

    @staticmethod
    def _get_client() -> Client:
        supabase_url = os.getenv("SUPABASE_URL")
        supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_PUBLISHABLE_KEY")
        if not supabase_url or not supabase_key:
            raise RuntimeError("Supabase is not configured for intelligence aggregation")
        return create_client(supabase_url, supabase_key)

    def _metric(
        self,
        *,
        available: bool,
        value: Any,
        source_table: str,
        source_fields: Iterable[str],
        description: str,
        trend_window_days: Optional[int] = None,
        notes: Optional[Iterable[str]] = None,
    ) -> VerifiedMetric:
        return VerifiedMetric(
            available=available,
            value=value,
            source_table=source_table,
            source_fields=list(source_fields),
            description=description,
            trend_window_days=trend_window_days,
            notes=list(notes or []),
        )

    def get_user_daily_metrics(self, user_id: str) -> DailyIntelligenceMetrics:
        product_rows = (
            self.client.table("products")
            .select("id, user_id, name, is_active, created_at, updated_at, category_id")
            .eq("user_id", user_id)
            .execute()
        )
        product_data = product_rows.data or []

        category_rows = (
            self.client.table("product_categories")
            .select("id, user_id, name")
            .eq("user_id", user_id)
            .execute()
        )
        category_data = category_rows.data or []

        account_rows = (
            self.client.table("instagram_accounts")
            .select("id, user_id, instagram_business_id, access_token")
            .eq("user_id", user_id)
            .execute()
        )
        account_data = account_rows.data or []
        account_ids = [row.get("id") for row in account_data if row.get("id")]

        instagram_user_rows = []
        if account_ids:
            instagram_user_rows = (
                self.client.table("instagram_users")
                .select("id, instagram_account_id, instagram_user_id, username")
                .in_("instagram_account_id", account_ids)
                .execute()
            ).data or []

        knowledge_rows = (
            self.client.table("knowledge_documents")
            .select("id, title, user_id, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        knowledge_data = knowledge_rows.data or []

        prompt_row = (
            self.client.table("prompts")
            .select("user_id, system_prompt, notify_prompt, about_me")
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        prompt_data = (prompt_row.data or [{}])[0]

        total_products = len(product_data)
        active_products = sum(1 for row in product_data if row.get("is_active") is not False)
        inactive_products = total_products - active_products
        category_count = len(category_data)

        created_dates = [
            _parse_datetime(row.get("created_at"))
            for row in product_data
            if _parse_datetime(row.get("created_at")) is not None
        ]
        updated_dates = [
            _parse_datetime(row.get("updated_at"))
            for row in product_data
            if _parse_datetime(row.get("updated_at")) is not None
        ]

        window_start = datetime.now(timezone.utc) - timedelta(days=7)
        recent_created_count = sum(
            1 for created_at in created_dates if created_at and created_at >= window_start
        )
        recent_updated_count = sum(
            1 for updated_at in updated_dates if updated_at and updated_at >= window_start
        )
        recent_catalogue_activity_value = {
            "created_in_last_7_days": recent_created_count,
            "updated_in_last_7_days": recent_updated_count,
            "recent_activity_has_data": bool(created_dates or updated_dates),
        }

        newest_product_name = None
        newest_product_at = None
        if product_data:
            newest_row = max(
                product_data,
                key=lambda row: (_parse_datetime(row.get("created_at")) or datetime.min.replace(tzinfo=timezone.utc), row.get("name") or ""),
            )
            newest_product_at = _parse_datetime(newest_row.get("created_at"))
            newest_product_name = newest_row.get("name")

        if newest_product_at is not None:
            newest_product_metric = self._metric(
                available=True,
                value=newest_product_at.isoformat(),
                source_table="products",
                source_fields=["created_at", "name"],
                description="Most recently created product for this user.",
                notes=["This is the newest item in the catalogue for trend and freshness analysis."],
            )
        else:
            newest_product_metric = self._metric(
                available=False,
                value=None,
                source_table="products",
                source_fields=["created_at", "name"],
                description="Most recent product timestamp is unavailable because no product created_at values are present.",
            )

        if newest_product_name is not None:
            newest_name_metric = self._metric(
                available=True,
                value=newest_product_name,
                source_table="products",
                source_fields=["name", "created_at"],
                description="Newest product name associated with the most recent catalogue entry.",
            )
        else:
            newest_name_metric = self._metric(
                available=False,
                value=None,
                source_table="products",
                source_fields=["name", "created_at"],
                description="Newest product name is unavailable because no products are present or timestamps are missing.",
            )

        connected_account_count = len(account_data)
        instagram_user_count = len(instagram_user_rows)
        known_usernames = sum(
            1
            for row in instagram_user_rows
            if isinstance(row.get("username"), str) and row.get("username", "").strip()
        )
        username_coverage_value = 0.0
        if instagram_user_count:
            username_coverage_value = round((known_usernames / instagram_user_count) * 100, 2)

        knowledge_count = len(knowledge_data)
        latest_knowledge_at = None
        if knowledge_data:
            latest_knowledge_at = max(
                (_parse_datetime(row.get("created_at")) for row in knowledge_data if _parse_datetime(row.get("created_at")) is not None),
                default=None,
            )

        system_prompt_present = bool((prompt_data or {}).get("system_prompt"))
        notify_prompt_present = bool((prompt_data or {}).get("notify_prompt"))
        about_me_present = bool((prompt_data or {}).get("about_me"))
        prompt_count = sum([system_prompt_present, notify_prompt_present, about_me_present])

        product_signals = ProductSignals(
            total_products=self._metric(
                available=total_products >= 0,
                value=total_products,
                source_table="products",
                source_fields=["id"],
                description="Total number of products owned by the user.",
                notes=["This is the raw catalogue size and is directly available from the products table."],
            ),
            active_products=self._metric(
                available=True,
                value=active_products,
                source_table="products",
                source_fields=["is_active"],
                description="Number of active products currently in the catalogue.",
            ),
            inactive_products=self._metric(
                available=True,
                value=inactive_products,
                source_table="products",
                source_fields=["is_active"],
                description="Number of inactive products that are not currently active.",
            ),
            category_count=self._metric(
                available=True,
                value=category_count,
                source_table="product_categories",
                source_fields=["id"],
                description="Number of product categories configured by the user.",
            ),
            recent_catalogue_activity=self._metric(
                available=bool(product_data),
                value=recent_catalogue_activity_value,
                source_table="products",
                source_fields=["created_at", "updated_at"],
                description="Recent product catalogue activity over the last seven days.",
                trend_window_days=7,
                notes=["This indicates whether the catalogue is actively changing and can support prioritization."],
            ),
            newest_product_at=newest_product_metric,
            newest_product_name=newest_name_metric,
        )

        instagram_signals = InstagramSignals(
            connected_account_count=self._metric(
                available=True,
                value=connected_account_count,
                source_table="instagram_accounts",
                source_fields=["id", "user_id"],
                description="Number of Instagram business accounts linked to the user.",
            ),
            instagram_user_count=self._metric(
                available=True,
                value=instagram_user_count,
                source_table="instagram_users",
                source_fields=["id", "instagram_account_id"],
                description="Number of unique Instagram users known from connected account analytics.",
            ),
            username_coverage=self._metric(
                available=instagram_user_count > 0,
                value=username_coverage_value,
                source_table="instagram_users",
                source_fields=["username"],
                description="Percentage of known Instagram users with a resolved username.",
                notes=["This helps evaluate whether user identity information is complete enough for follow-up and audience analysis."],
            ),
            user_identity_coverage=self._metric(
                available=connected_account_count > 0 or instagram_user_count > 0,
                value={
                    "known_user_count": known_usernames,
                    "missing_username_count": max(instagram_user_count - known_usernames, 0),
                    "username_coverage_percent": username_coverage_value,
                },
                source_table="instagram_users",
                source_fields=["username", "instagram_account_id"],
                description="Coverage of known Instagram user identities for the connected accounts.",
            ),
        )

        knowledge_signals = KnowledgeSignals(
            document_count=self._metric(
                available=True,
                value=knowledge_count,
                source_table="knowledge_documents",
                source_fields=["id"],
                description="Number of knowledge documents stored for the user.",
            ),
            latest_document_at=(
                self._metric(
                    available=latest_knowledge_at is not None,
                    value=latest_knowledge_at.isoformat() if latest_knowledge_at else None,
                    source_table="knowledge_documents",
                    source_fields=["created_at"],
                    description="Most recent knowledge document timestamp for this user.",
                )
                if knowledge_count > 0
                else None
            ),
            has_knowledge_base=self._metric(
                available=True,
                value=knowledge_count > 0,
                source_table="knowledge_documents",
                source_fields=["id"],
                description="Whether the user has at least one stored knowledge document available for business context.",
            ),
        )

        prompt_signals = PromptSignals(
            configured_prompt_count=self._metric(
                available=True,
                value=prompt_count,
                source_table="prompts",
                source_fields=["system_prompt", "notify_prompt", "about_me"],
                description="Number of configured prompt fields currently available for the user.",
            ),
            has_system_prompt=self._metric(
                available=True,
                value=system_prompt_present,
                source_table="prompts",
                source_fields=["system_prompt"],
                description="Whether a system prompt is configured for the user.",
            ),
            has_notify_prompt=self._metric(
                available=True,
                value=notify_prompt_present,
                source_table="prompts",
                source_fields=["notify_prompt"],
                description="Whether a notify prompt is configured for the user.",
            ),
            has_about_me=self._metric(
                available=True,
                value=about_me_present,
                source_table="prompts",
                source_fields=["about_me"],
                description="Whether business/about-me context is configured for the user.",
            ),
        )

        engagement_signal = self._metric(
            available=False,
            value=None,
            source_table="none",
            source_fields=[],
            description="No engagement activity table or engagement columns are referenced in the current repository, so engagement metrics are not available from verified data sources.",
            notes=["This metric intentionally remains unavailable rather than being fabricated."],
        )

        missing_metrics = []
        if not engagement_signal.available:
            missing_metrics.append("engagement")

        return DailyIntelligenceMetrics(
            user_id=user_id,
            products=product_signals,
            instagram=instagram_signals,
            knowledge=knowledge_signals,
            prompts=prompt_signals,
            engagement=EngagementSignals(available=engagement_signal),
            missing_metrics=missing_metrics,
        )


intelligence_service = IntelligenceService()
