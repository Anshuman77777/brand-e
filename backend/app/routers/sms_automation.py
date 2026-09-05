import logging

from fastapi import APIRouter, Depends, HTTPException
from langchain_groq import ChatGroq

from app.core.auth import get_current_user_id
from app.core.config import GROQ_API_KEY, GROQ_MODEL
from app.schemas.sms_automation import (
    SMSAutomationCreate,
    SMSAutomationUpdate,
    SMSGenerateRequest,
    SMSGenerateResponse,
    SMSTestRequest,
)
from app.services.embeddings import get_supabase_admin_client
from app.services.sms import send_sms


router = APIRouter(
    prefix="/sms-automations",
    tags=["SMS Automation"],
)

logger = logging.getLogger(__name__)


# ============================================================
# GET ALL SMS AUTOMATIONS
# ============================================================

@router.get("")
async def get_sms_automations(
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return response.data or []

    except Exception as exc:
        logger.error(
            "Failed to fetch SMS automations: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch SMS automations: {str(exc)}",
        ) from exc


# ============================================================
# GET ONE SMS AUTOMATION
# ============================================================

@router.get("/{automation_id}")
async def get_sms_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .select("*")
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="SMS automation not found",
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "Failed to fetch SMS automation: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch SMS automation: {str(exc)}",
        ) from exc


# ============================================================
# CREATE SMS AUTOMATION
# ============================================================

@router.post("")
async def create_sms_automation(
    payload: SMSAutomationCreate,
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        data = payload.model_dump()

        # Always associate the automation with the
        # currently authenticated Brand-E user.
        data["user_id"] = user_id

        # SMS is only intended for customers who have
        # explicitly opted in to SMS.
        data["audience"] = "instagram_engaged_sms_opted_in"

        logger.info(
            "Creating SMS automation for user %s",
            user_id,
        )

        response = (
            client
            .table("sms_automations")
            .insert(data)
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=400,
                detail="Supabase did not return the created SMS automation.",
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS automation creation failed: %s",
            exc,
            exc_info=True,
        )

        # IMPORTANT:
        # Return the actual Supabase error so the frontend
        # does not simply display "Failed to fetch".
        raise HTTPException(
            status_code=400,
            detail=f"SMS automation could not be created: {str(exc)}",
        ) from exc


# ============================================================
# UPDATE SMS AUTOMATION
# ============================================================

@router.put("/{automation_id}")
async def update_sms_automation(
    automation_id: str,
    payload: SMSAutomationUpdate,
    user_id: str = Depends(get_current_user_id),
):
    updates = payload.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No SMS automation fields to update.",
        )

    # Keep SMS audience restricted to opted-in customers.
    updates["audience"] = "instagram_engaged_sms_opted_in"

    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .update(updates)
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="SMS automation not found.",
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS automation update failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=400,
            detail=f"SMS automation could not be updated: {str(exc)}",
        ) from exc


# ============================================================
# DELETE SMS AUTOMATION
# ============================================================

@router.delete("/{automation_id}")
async def delete_sms_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .delete()
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="SMS automation not found.",
            )

        return {
            "success": True,
            "deleted": True,
        }

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS automation deletion failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=400,
            detail=f"SMS automation could not be deleted: {str(exc)}",
        ) from exc


# ============================================================
# ACTIVATE SMS AUTOMATION
# ============================================================

@router.post("/{automation_id}/activate")
async def activate_sms_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .update({"status": "active"})
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="SMS automation not found.",
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS automation activation failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=400,
            detail=f"SMS automation could not be activated: {str(exc)}",
        ) from exc


# ============================================================
# PAUSE SMS AUTOMATION
# ============================================================

@router.post("/{automation_id}/pause")
async def pause_sms_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):
    try:
        client = get_supabase_admin_client()

        response = (
            client
            .table("sms_automations")
            .update({"status": "paused"})
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .select("*")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="SMS automation not found.",
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS automation pause failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=400,
            detail=f"SMS automation could not be paused: {str(exc)}",
        ) from exc


# ============================================================
# AI SMS GENERATION
# ============================================================

@router.post(
    "/generate",
    response_model=SMSGenerateResponse,
)
async def generate_sms_message(
    payload: SMSGenerateRequest,
    user_id: str = Depends(get_current_user_id),
):
    if not GROQ_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="AI provider is not configured.",
        )

    prompt = f"""
You are the AI customer follow-up assistant for Brand-E.

Create one short, natural SMS based on the customer's Instagram
conversation and buying journey.

Brand:
{payload.brand_name}

Customer:
{payload.customer_name or "Customer"}

Product:
{payload.product_name or "Not specified"}

Customer intent:
{payload.customer_intent or "Not specified"}

Customer question:
{payload.customer_question or "Not specified"}

Purchase status:
{payload.purchase_status or "Not specified"}

Instagram conversation/context:
{payload.instagram_context or "No Instagram context provided"}

Trigger:
{payload.trigger}

Brand instruction:
{payload.instruction or "No additional instruction"}

RULES:

- Write only the SMS message.
- Keep it short and conversational.
- Preferably keep it under 320 characters.
- Make it relevant to the Instagram conversation.
- Be helpful rather than pushy.
- Do not invent customer information.
- Do not invent product information.
- Do not invent prices or discounts.
- Do not invent links.
- Do not claim that a customer purchased something unless purchase status
  explicitly confirms it.
- Do not make medical claims.
- Do not use hashtags.
- Do not use a subject line.
- Do not use excessive emojis.
- Do not pressure the customer to buy.
- If the customer asked a question, address it naturally.
- If the customer showed purchase intent but did not purchase, create a
  gentle follow-up.

Example:

"Hi Priya, just following up on the moisturizer you asked about on Instagram.
Let us know if you'd like any help choosing the right one."

Return only the final SMS.
"""

    try:
        model = ChatGroq(
            api_key=GROQ_API_KEY,
            model=GROQ_MODEL,
            temperature=0.4,
            max_tokens=256,
            timeout=20,
            max_retries=1,
        )

        result = await model.ainvoke(prompt)

        message = result.content

        if isinstance(message, list):
            message = " ".join(
                str(part.get("text", part))
                if isinstance(part, dict)
                else str(part)
                for part in message
            )

        message = str(message).strip()

        if not message:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty SMS message.",
            )

        return SMSGenerateResponse(
            message=message,
        )

    except HTTPException:
        raise

    except Exception as exc:
        logger.error(
            "SMS AI generation failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=502,
            detail=f"AI SMS generation failed: {str(exc)}",
        ) from exc


# ============================================================
# TEST SMS
# ============================================================

@router.post("/test")
async def test_sms(
    payload: SMSTestRequest,
    user_id: str = Depends(get_current_user_id),
):
    phone_number = payload.phone_number.strip()
    message = payload.message.strip()

    if not phone_number:
        raise HTTPException(
            status_code=400,
            detail="Phone number is required.",
        )

    if not message:
        raise HTTPException(
            status_code=400,
            detail="SMS message is required.",
        )

    try:
        result = send_sms(
            to_phone=phone_number,
            message=message,
        )

        return {
            "success": True,
            "result": result,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        logger.error(
            "Test SMS failed: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=502,
            detail=f"Test SMS could not be sent: {str(exc)}",
        ) from exc