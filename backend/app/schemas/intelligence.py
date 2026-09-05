from __future__ import annotations

from datetime import datetime
from typing import Any, List, Optional

from pydantic import BaseModel, Field


class VerifiedMetric(BaseModel):
    available: bool = True
    value: Any = None
    source_table: str = ""
    source_fields: List[str] = Field(default_factory=list)
    description: str = ""
    trend_window_days: Optional[int] = None
    notes: List[str] = Field(default_factory=list)


class ProductSignals(BaseModel):
    total_products: VerifiedMetric
    active_products: VerifiedMetric
    inactive_products: VerifiedMetric
    category_count: VerifiedMetric
    recent_catalogue_activity: VerifiedMetric
    newest_product_at: Optional[VerifiedMetric] = None
    newest_product_name: Optional[VerifiedMetric] = None


class InstagramSignals(BaseModel):
    connected_account_count: VerifiedMetric
    instagram_user_count: VerifiedMetric
    username_coverage: VerifiedMetric
    user_identity_coverage: VerifiedMetric


class KnowledgeSignals(BaseModel):
    document_count: VerifiedMetric
    latest_document_at: Optional[VerifiedMetric] = None
    has_knowledge_base: VerifiedMetric


class PromptSignals(BaseModel):
    configured_prompt_count: VerifiedMetric
    has_system_prompt: VerifiedMetric
    has_notify_prompt: VerifiedMetric
    has_about_me: VerifiedMetric


class EngagementSignals(BaseModel):
    available: VerifiedMetric


class IntelligenceInsight(BaseModel):
    id: str
    type: str
    title: str
    description: str
    priority: str
    severity: str
    metric: str
    metric_label: str
    reason: str
    recommended_action: str
    action: str
    confidence: float
    supporting_data: dict


class DailyIntelligenceMetrics(BaseModel):
    user_id: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    products: ProductSignals
    instagram: InstagramSignals
    knowledge: KnowledgeSignals
    prompts: PromptSignals
    engagement: EngagementSignals
    missing_metrics: List[str] = Field(default_factory=list)
