from fastapi import APIRouter, HTTPException, Query, Body

from app.schemas.comment_moderation import (
    CommentModerationRuleCreate,
    CommentModerationRuleResponse,
)
from app.services.comment_moderation import comment_moderation_service

router = APIRouter(prefix="/comment-moderation", tags=["comment moderation"])


@router.get("", response_model=list[CommentModerationRuleResponse])
async def list_comment_moderation_rules(user_id: str = Query(..., description="User ID to filter comment moderation rules")):
    return comment_moderation_service.list_rules(user_id)


@router.post("", response_model=CommentModerationRuleResponse, status_code=201)
async def create_comment_moderation_rule(payload: CommentModerationRuleCreate):
    return comment_moderation_service.create_rule(payload)


@router.delete("/{rule_id}", response_model=CommentModerationRuleResponse)
async def delete_comment_moderation_rule(rule_id: str, user_id: str = Query(..., description="User ID of the owner")):
    rule = comment_moderation_service.delete_rule(rule_id, user_id)
    if rule is None:
        raise HTTPException(status_code=404, detail="Comment moderation rule not found")
    return rule


@router.delete("", response_model=list[CommentModerationRuleResponse])
async def delete_all_comment_moderation_rules(user_id: str = Query(..., description="User ID to delete all comment moderation rules")):
    return comment_moderation_service.delete_all_rules(user_id)


@router.patch("/{rule_id}", response_model=CommentModerationRuleResponse)
async def update_comment_moderation_rule(rule_id: str, user_id: str = Query(..., description="User ID of the owner"), payload: dict = Body(...)):
    if "similarity_threshold" not in payload:
        raise HTTPException(status_code=400, detail="similarity_threshold is required")
    try:
        threshold = float(payload["similarity_threshold"])
    except Exception:
        raise HTTPException(status_code=400, detail="similarity_threshold must be a number")

    rule = comment_moderation_service.update_rule(rule_id, user_id, threshold)
    if rule is None:
        raise HTTPException(status_code=404, detail="Comment moderation rule not found")
    return rule
