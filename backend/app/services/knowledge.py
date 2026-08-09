import os
from typing import List, Optional

from dotenv import load_dotenv
from supabase import Client, create_client

from app.schemas.knowledge import KnowledgeDocumentCreate, KnowledgeDocumentResponse
from app.services.embeddings import store_embeddings

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY")


class KnowledgeService:
    def __init__(self) -> None:
        if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
            raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")
        self.client: Client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

    def create_document(self, payload: KnowledgeDocumentCreate) -> KnowledgeDocumentResponse:
        document_payload = {
            "title": payload.title,
            "content": payload.content,
            "user_id": payload.user_id,
            "metadata": payload.metadata or {},
        }
        response = self.client.table("knowledge_documents").insert(document_payload).execute()
        row = response.data[0]
        store_embeddings(str(row["id"]), row["title"], row["content"], row.get("metadata", {}) or {})
        return KnowledgeDocumentResponse(
            id=str(row["id"]),
            title=row["title"],
            content=row["content"],
            user_id=row.get("user_id") or payload.user_id,
            metadata=row.get("metadata", {}) or {},
            created_at=row.get("created_at"),
        )

    def delete_document(self, document_id: str, user_id: str) -> Optional[KnowledgeDocumentResponse]:
        response = (
            self.client
            .table("knowledge_documents")
            .delete()
            .eq("id", document_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not response.data:
            return None

        row = response.data[0]
        return KnowledgeDocumentResponse(
            id=str(row["id"]),
            title=row["title"],
            content=row["content"],
            user_id=row.get("user_id") or "",
            metadata=row.get("metadata", {}) or {},
            created_at=row.get("created_at"),
        )

    def list_documents(self, user_id: str) -> List[KnowledgeDocumentResponse]:
        response = (
            self.client
            .table("knowledge_documents")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return [
            KnowledgeDocumentResponse(
                id=str(row["id"]),
                title=row["title"],
                content=row["content"],
                user_id=row.get("user_id") or "",
                metadata=row.get("metadata", {}) or {},
                created_at=row.get("created_at"),
            )
            for row in response.data
        ]


knowledge_service = KnowledgeService()
