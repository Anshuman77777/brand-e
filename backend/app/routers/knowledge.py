from fastapi import APIRouter, HTTPException, Query

from app.schemas.knowledge import KnowledgeDocumentCreate, KnowledgeDocumentResponse
from app.services.knowledge import knowledge_service

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.get("", response_model=list[KnowledgeDocumentResponse])
async def list_documents(user_id: str = Query(..., description="User ID to filter documents")):
    return knowledge_service.list_documents(user_id)


@router.post("", response_model=KnowledgeDocumentResponse, status_code=201)
async def create_document(payload: KnowledgeDocumentCreate):
    return knowledge_service.create_document(payload)


@router.delete("/{document_id}", response_model=KnowledgeDocumentResponse)
async def delete_document(document_id: str, user_id: str = Query(..., description="User ID of the owner")):
    document = knowledge_service.delete_document(document_id, user_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return document
