from datetime import datetime
from pydantic import BaseModel, Field


class CommentModerationRuleCreate(BaseModel):
    user_id: str = Field(..., min_length=1)
    forbidden_comment: str = Field(..., min_length=1)
    similarity_threshold: float = Field(default=0.8, ge=0.0, le=1.0)


class CommentModerationRuleResponse(BaseModel):
    id: str
    user_id: str
    forbidden_comment: str
    similarity_threshold: float
    created_at: datetime
    updated_at: datetime
