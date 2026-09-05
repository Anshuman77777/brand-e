from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class SMSAutomationCreate(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=120,
    )

    trigger: str = Field(
        default="product_question",
        min_length=2,
        max_length=100,
    )

    delay_hours: int = Field(
        default=0,
        ge=0,
        le=720,
    )

    audience: str = Field(
        default="instagram_engaged_sms_opted_in",
        max_length=120,
    )

    instruction: Optional[str] = None

    message_body: Optional[str] = Field(
        default=None,
        max_length=320,
    )

    status: str = Field(
        default="paused",
        max_length=30,
    )


class SMSAutomationUpdate(BaseModel):
    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=120,
    )

    trigger: Optional[str] = None

    delay_hours: Optional[int] = Field(
        default=None,
        ge=0,
        le=720,
    )

    audience: Optional[str] = None

    instruction: Optional[str] = None

    message_body: Optional[str] = Field(
        default=None,
        max_length=320,
    )

    status: Optional[str] = None


class SMSGenerateRequest(BaseModel):
    brand_name: str

    customer_name: Optional[str] = None
    product_name: Optional[str] = None

    customer_intent: Optional[str] = None
    customer_question: Optional[str] = None
    purchase_status: Optional[str] = None

    instagram_context: Optional[str] = None

    trigger: str

    instruction: Optional[str] = None


class SMSGenerateResponse(BaseModel):
    message: str


class SMSTestRequest(BaseModel):
    phone_number: str = Field(
        min_length=10,
        max_length=20,
    )

    message: str = Field(
        min_length=1,
        max_length=320,
    )


class SMSAutomationResponse(SMSAutomationCreate):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime