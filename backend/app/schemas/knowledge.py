from datetime import datetime, timezone
from typing import Any, Dict, Optional
from uuid import uuid4

from pydantic import BaseModel, Field


class KnowledgeDocumentCreate(BaseModel):
    title: str = Field(..., min_length=1)
    content: str = Field(..., min_length=1)
    user_id: str = Field(..., min_length=1)
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)


class KnowledgeDocumentResponse(BaseModel):
    id: str
    title: str
    content: str
    user_id: str
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    @classmethod
    def from_payload(cls, payload: KnowledgeDocumentCreate, document_id: str) -> "KnowledgeDocumentResponse":
        return cls(
            id=document_id,
            title=payload.title,
            content=payload.content,
            user_id=payload.user_id,
            metadata=payload.metadata or {},
            created_at=datetime.now(timezone.utc),
        )
