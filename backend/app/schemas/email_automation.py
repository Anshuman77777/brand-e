from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class EmailAutomationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    campaign_type: str = "promotional_sale"
    audience: str = "all_customers"
    product_id: Optional[str] = None
    offer: Optional[str] = None
    instruction: Optional[str] = None
    schedule_at: Optional[datetime] = None
    email_subject: Optional[str] = None
    email_content: Optional[str] = None
    status: str = "draft"


class EmailAutomationUpdate(BaseModel):
    name: Optional[str] = None
    campaign_type: Optional[str] = None
    audience: Optional[str] = None
    product_id: Optional[str] = None
    offer: Optional[str] = None
    instruction: Optional[str] = None
    schedule_at: Optional[datetime] = None
    email_subject: Optional[str] = None
    email_content: Optional[str] = None
    status: Optional[str] = None


class EmailGenerateRequest(BaseModel):
    campaign_type: Optional[str] = "auto"
    audience: str = "all_customers"
    product_ids: Optional[List[str]] = None
    product_name: Optional[str] = None
    product_description: Optional[str] = None
    offer: Optional[str] = None
    instruction: Optional[str] = None


class EmailGenerateResponse(BaseModel):
    subject: str
    content: str


class EmailSendRequest(BaseModel):
    automation_id: Optional[str] = None
    subject: str
    content: str


class ActivateRequest(BaseModel):
    schedule_at: Optional[datetime] = None


class EmailAutomationResponse(EmailAutomationCreate):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
