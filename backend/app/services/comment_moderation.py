import os
from typing import List, Optional

from dotenv import load_dotenv
from supabase import Client, create_client

from app.schemas.comment_moderation import (
    CommentModerationRuleCreate,
    CommentModerationRuleResponse,
)
from app.services.embeddings import generate_embedding

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")


class CommentModerationService:
    def __init__(self) -> None:
        if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
            raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")
        self.client: Client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

    def create_rule(self, payload: CommentModerationRuleCreate) -> CommentModerationRuleResponse:
        embedding = generate_embedding(payload.forbidden_comment)
        rule_payload = {
            "user_id": payload.user_id,
            "forbidden_comment": payload.forbidden_comment,
            "similarity_threshold": payload.similarity_threshold,
            "embedding": embedding,
        }
        response = self.client.table("comment_moderation_rules").insert(rule_payload).execute()
        row = response.data[0]

        return CommentModerationRuleResponse(
            id=str(row["id"]),
            user_id=row.get("user_id") or payload.user_id,
            forbidden_comment=row["forbidden_comment"],
            similarity_threshold=float(row["similarity_threshold"]),
            created_at=row.get("created_at"),
            updated_at=row.get("updated_at"),
        )

    def list_rules(self, user_id: str) -> List[CommentModerationRuleResponse]:
        response = (
            self.client
            .table("comment_moderation_rules")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return [
            CommentModerationRuleResponse(
                id=str(row["id"]),
                user_id=row.get("user_id") or "",
                forbidden_comment=row["forbidden_comment"],
                similarity_threshold=float(row["similarity_threshold"]),
                created_at=row.get("created_at"),
                updated_at=row.get("updated_at"),
            )
            for row in response.data
        ]

    def delete_rule(self, rule_id: str, user_id: str) -> Optional[CommentModerationRuleResponse]:
        response = (
            self.client
            .table("comment_moderation_rules")
            .delete()
            .eq("id", rule_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not response.data:
            return None

        row = response.data[0]
        return CommentModerationRuleResponse(
            id=str(row["id"]),
            user_id=row.get("user_id") or "",
            forbidden_comment=row["forbidden_comment"],
            similarity_threshold=float(row["similarity_threshold"]),
            created_at=row.get("created_at"),
            updated_at=row.get("updated_at"),
        )

    def delete_all_rules(self, user_id: str) -> List[CommentModerationRuleResponse]:
        response = (
            self.client
            .table("comment_moderation_rules")
            .delete()
            .eq("user_id", user_id)
            .execute()
        )
        return [
            CommentModerationRuleResponse(
                id=str(row["id"]),
                user_id=row.get("user_id") or "",
                forbidden_comment=row["forbidden_comment"],
                similarity_threshold=float(row["similarity_threshold"]),
                created_at=row.get("created_at"),
                updated_at=row.get("updated_at"),
            )
            for row in response.data or []
        ]


comment_moderation_service = CommentModerationService()
