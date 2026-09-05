from fastapi import APIRouter, Depends, HTTPException
from app.schemas.email_automation import (
    EmailAutomationCreate,
    EmailAutomationUpdate,
    EmailGenerateRequest,
)
from app.services.email import send_email

router = APIRouter(
    prefix="/email-automations",
    tags=["Email Automation"],
)


def get_current_user():
    """
    Replace this with Brand-E's existing authentication dependency.
    """
    raise NotImplementedError("Use your existing authenticated user dependency")


def get_supabase():
    """
    Replace this with Brand-E's existing Supabase client.
    """
    raise NotImplementedError("Use your existing Supabase client")


@router.get("")
async def get_email_automations(
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )

    return result.data


@router.post("")
async def create_email_automation(
    payload: EmailAutomationCreate,
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    data = payload.model_dump()
    data["user_id"] = user.id

    result = (
        supabase
        .table("email_automations")
        .insert(data)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=400,
            detail="Unable to create email campaign",
        )

    return result.data[0]


@router.put("/{automation_id}")
async def update_email_automation(
    automation_id: str,
    payload: EmailAutomationUpdate,
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    update_data = {
        key: value
        for key, value in payload.model_dump().items()
        if value is not None
    }

    result = (
        supabase
        .table("email_automations")
        .update(update_data)
        .eq("id", automation_id)
        .eq("user_id", user.id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Email campaign not found",
        )

    return result.data[0]


@router.delete("/{automation_id}")
async def delete_email_automation(
    automation_id: str,
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .delete()
        .eq("id", automation_id)
        .eq("user_id", user.id)
        .execute()
    )

    return {
        "success": True,
        "deleted": bool(result.data),
    }


@router.post("/{automation_id}/activate")
async def activate_email_automation(
    automation_id: str,
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .update({"status": "active"})
        .eq("id", automation_id)
        .eq("user_id", user.id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found",
        )

    return result.data[0]


@router.post("/{automation_id}/pause")
async def pause_email_automation(
    automation_id: str,
    user=Depends(get_current_user),
):
    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .update({"status": "paused"})
        .eq("id", automation_id)
        .eq("user_id", user.id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found",
        )

    return result.data[0]


@router.post("/test")
async def test_email(
    to_email: str,
    subject: str,
    content: str,
    user=Depends(get_current_user),
):
    try:
        result = send_email(
            to_email=to_email,
            subject=subject,
            html_content=content,
        )

        return {
            "success": True,
            "provider_response": result,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )