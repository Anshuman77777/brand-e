import asyncio
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from langchain_groq import ChatGroq

from app.core.auth import get_current_user_id
from app.core.config import (
    GROQ_API_KEY,
    GROQ_MODEL,
    INSTAGRAM_HANDLE,
    INSTAGRAM_PROFILE_URL,
)
from app.services.embeddings import get_supabase_admin_client

from app.schemas.email_automation import (
    ActivateRequest,
    EmailAutomationCreate,
    EmailAutomationUpdate,
    EmailGenerateRequest,
    EmailSendRequest,
)

from app.services.email_campaign import (
    CAMPAIGN_TYPE_GUIDES,
    build_generation_prompt,
    classify_campaign_type,
    get_catalogue_products,
    html_to_plain_text,
)
from app.services.email_sender import (
    get_recipients,
    send_campaign_bulk,
)
from app.services.image_service import (
    generate_marketing_image,
    is_image_generation_configured,
)

import json
import uuid


router = APIRouter(
    prefix="/email-automations",
    tags=["Email Automation"],
)


# ============================================================
# SUPABASE CLIENT
# ============================================================

def get_supabase():
    return get_supabase_admin_client()


# ============================================================
# UPLOAD GENERATED IMAGE TO SUPABASE STORAGE
# ============================================================

def upload_email_image(image_bytes: bytes, user_id: str) -> str:
    """
    Upload generated AI image to Supabase Storage and return
    a public URL.
    """

    supabase = get_supabase()

    file_name = f"{user_id}/{uuid.uuid4()}.png"

    try:
        supabase.storage.from_("email-images").upload(
            file_name,
            image_bytes,
            {
                "content-type": "image/png",
                "upsert": "true",
            },
        )

        public_url = (
            supabase
            .storage
            .from_("email-images")
            .get_public_url(file_name)
        )

        if not public_url:
            raise RuntimeError(
                "Supabase did not return a public image URL."
            )

        return public_url

    except Exception as exc:
        print("========== IMAGE UPLOAD ERROR ==========")
        print(repr(exc))
        print("========================================")

        raise RuntimeError(
            f"Could not upload generated image to Supabase: {exc}"
        ) from exc


# ============================================================
# GET ALL EMAIL AUTOMATIONS
# ============================================================

@router.get("")
async def get_email_automations(
    user_id: str = Depends(get_current_user_id),
):
    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return result.data


# ============================================================
# CREATE EMAIL AUTOMATION
# ============================================================

@router.post("")
async def create_email_automation(
    payload: EmailAutomationCreate,
    user_id: str = Depends(get_current_user_id),
):
    supabase = get_supabase()

    data = payload.model_dump()
    data["user_id"] = user_id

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


# ============================================================
# GENERATE AI EMAIL + AI IMAGE
# ============================================================

@router.post("/generate")
async def generate_email(
    payload: EmailGenerateRequest,
    user_id: str = Depends(get_current_user_id),
):
    instruction = payload.instruction.strip()

    if not instruction:
        raise HTTPException(
            status_code=400,
            detail="Email instruction is required",
        )

    if not GROQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is not configured",
        )

    try:

        # ====================================================
        # STEP 0 — UNDERSTAND THE CAMPAIGN TYPE
        # ====================================================

        resolved_type = (payload.campaign_type or "auto").strip()
        type_source = "explicit"

        if resolved_type == "auto":

            resolved_type, type_source, type_reason = (
                await classify_campaign_type(
                    instruction=instruction,
                    offer=payload.offer,
                    product_hint=payload.product_name,
                )
            )

            print("========== CAMPAIGN TYPE DETECTED ==========")
            print(f"Detected: {resolved_type}")
            print(f"Source: {type_source}")
            print(f"Reason: {type_reason}")
            print("============================================")

        if resolved_type not in CAMPAIGN_TYPE_GUIDES:
            resolved_type = "custom"

        # ====================================================
        # STEP 1 — PULL REAL PRODUCTS FROM THE CATALOGUE
        # ====================================================

        products = []

        try:

            products = await asyncio.to_thread(
                get_catalogue_products,
                user_id=user_id,
                product_ids=payload.product_ids,
                query=instruction if not payload.product_ids else None,
            )

        except Exception as product_exc:

            print("========== CATALOGUE FETCH WARNING ==========")
            print(repr(product_exc))
            print("=============================================")

            products = []

        print("========== CATALOGUE PRODUCTS SELECTED ==========")
        for product in products:
            print(f"  - {product['name']} ({product.get('currency', 'INR')} {product.get('price')})")
        print("==================================================")

        # ====================================================
        # STEP 2 — GENERATE EMAIL WITH GROQ
        # ====================================================

        llm = ChatGroq(
            api_key=GROQ_API_KEY,
            model=GROQ_MODEL,
            temperature=0.7,
        )

        prompt = build_generation_prompt(
            instruction=instruction,
            campaign_type=resolved_type,
            audience=payload.audience or "all_customers",
            offer=payload.offer,
            products=products,
            legacy_product_name=payload.product_name,
            legacy_product_description=payload.product_description,
        )

        response = await llm.ainvoke(prompt)

        raw_content = response.content

        if isinstance(raw_content, list):
            raw_content = "".join(
                str(item)
                for item in raw_content
            )

        raw_content = str(raw_content).strip()

        if raw_content.startswith("```"):
            raw_content = (
                raw_content
                .replace("```json", "", 1)
                .replace("```", "")
                .strip()
            )

        try:
            generated = json.loads(raw_content)

        except json.JSONDecodeError as exc:

            print("========== INVALID GROQ JSON ==========")
            print(raw_content)
            print("=======================================")

            raise HTTPException(
                status_code=500,
                detail=(
                    "AI returned an invalid email response. "
                    "Please try generating again."
                ),
            ) from exc

        subject = generated.get(
            "subject",
            "A Special Message from Brand-E",
        )

        content = generated.get(
            "content",
            "",
        )

        image_prompt = generated.get(
            "image_prompt",
            "",
        )

        if not content:
            raise HTTPException(
                status_code=500,
                detail="AI generated empty email content",
            )

        # ====================================================
        # STEP 3 — TRY AI IMAGE GENERATION
        # ====================================================

        image_url = None

        if (
            image_prompt
            and is_image_generation_configured()
        ):
            try:

                print(
                    "========== GENERATING AI EMAIL IMAGE =========="
                )

                print(
                    f"Image prompt: {image_prompt}"
                )

                print(
                    "==============================================="
                )

                image_bytes = generate_marketing_image(
                    prompt=image_prompt,
                    aspect_ratio="16:9",
                )

                if image_bytes:

                    print(
                        f"Generated image size: "
                        f"{len(image_bytes)} bytes"
                    )

                    image_url = upload_email_image(
                        image_bytes=image_bytes,
                        user_id=user_id,
                    )

                    print(
                        "========== AI IMAGE UPLOADED =========="
                    )

                    print(
                        f"Image URL: {image_url}"
                    )

                    print(
                        "======================================="
                    )

            except Exception as image_exc:

                print(
                    "========== AI IMAGE ERROR =========="
                )

                print(
                    repr(image_exc)
                )

                print(
                    "===================================="
                )

        # ====================================================
        # STEP 4 — INSERT AI IMAGE INTO EMAIL
        # ====================================================

        if image_url:

            image_html = f"""
<div style="margin:0 0 30px 0;text-align:center;">
    <img
        src="{image_url}"
        alt="Campaign image"
        style="
            display:block;
            width:100%;
            max-width:560px;
            height:auto;
            margin:0 auto;
            border-radius:12px;
        "
    />
</div>
"""

            if "<body" in content.lower():

                body_start = content.lower().find("<body")
                body_end = content.find(">", body_start)

                if body_end != -1:

                    content = (
                        content[:body_end + 1]
                        + image_html
                        + content[body_end + 1:]
                    )

                else:

                    content = (
                        image_html +
                        content
                    )

            else:

                content = (
                    image_html +
                    content
                )

        # ====================================================
        # STEP 5 — INSTAGRAM CTA LINK + PLAIN TEXT VERSION
        # ====================================================

        content = content.replace(
            'href="#"',
            f'href="{INSTAGRAM_PROFILE_URL}"',
        )

        content = content.replace(
            "href='#'",
            f'href="{INSTAGRAM_PROFILE_URL}"',
        )

        plain_text = html_to_plain_text(content)

        # ====================================================
        # RETURN GENERATED CAMPAIGN
        # ====================================================

        return {
            "success": True,
            "subject": subject,
            "content": content,
            "plain_text": plain_text,
            "instagram_url": INSTAGRAM_PROFILE_URL,
            "instagram_handle": INSTAGRAM_HANDLE,
            "image_url": image_url,
            "image_prompt": image_prompt,
            "campaign_type": resolved_type,
            "campaign_type_label": (
                CAMPAIGN_TYPE_GUIDES
                .get(resolved_type, {})
                .get("label", resolved_type)
            ),
            "type_source": type_source,
            "products_used": [
                {
                    "id": product["id"],
                    "name": product["name"],
                    "price": product.get("price"),
                    "currency": product.get("currency", "INR"),
                    "image_url": product.get("image_url"),
                }
                for product in products
            ],
        }

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "========== AI EMAIL GENERATION ERROR =========="
        )

        print(
            repr(exc)
        )

        print(
            "================================================"
        )

        raise HTTPException(
            status_code=500,
            detail=f"AI email generation failed: {str(exc)}",
        )


# ============================================================
# RECIPIENTS — CUSTOMER EMAIL LIST
# ============================================================

@router.get("/recipients")
async def list_email_recipients(
    user_id: str = Depends(get_current_user_id),
):

    recipients = await asyncio.to_thread(
        get_recipients,
        user_id,
    )

    return {
        "recipients": recipients,
        "count": len(recipients),
    }


# ============================================================
# SEND CAMPAIGN IN BULK TO ALL CUSTOMERS
# ============================================================

@router.post("/send-campaign")
async def send_campaign(
    payload: EmailSendRequest,
    user_id: str = Depends(get_current_user_id),
):

    subject = (payload.subject or "").strip()
    content = (payload.content or "").strip()

    if not subject:
        raise HTTPException(
            status_code=400,
            detail="Email subject is required",
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Email content is required",
        )

    try:

        outcome = await asyncio.to_thread(
            send_campaign_bulk,
            subject=subject,
            content=content,
            user_id=user_id,
            automation_id=payload.automation_id,
        )

    except Exception as exc:

        print("========== BULK SEND ERROR ==========")
        print(repr(exc))
        print("====================================")

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )

    print("========== BULK CAMPAIGN COMPLETE ==========")
    print(f"Total recipients: {outcome['total_recipients']}")
    print(f"Sent: {outcome['sent_count']}")
    print(f"Failed: {outcome['failed_count']}")
    print("=============================================")

    return {
        "success": True,
        **outcome,
    }


# ============================================================
# UPDATE EMAIL AUTOMATION
# ============================================================

@router.put("/{automation_id}")
async def update_email_automation(
    automation_id: str,
    payload: EmailAutomationUpdate,
    user_id: str = Depends(get_current_user_id),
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
        .eq("user_id", user_id)
        .execute()
    )

    if not result.data:

        raise HTTPException(
            status_code=404,
            detail="Email campaign not found",
        )

    return result.data[0]


# ============================================================
# DELETE EMAIL AUTOMATION
# ============================================================

@router.delete("/{automation_id}")
async def delete_email_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):

    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .delete()
        .eq("id", automation_id)
        .eq("user_id", user_id)
        .execute()
    )

    return {
        "success": True,
        "deleted": bool(result.data),
    }


# ============================================================
# ACTIVATE — SEND NOW OR SCHEDULE THE BULK SEND
# ============================================================

@router.post("/{automation_id}/activate")
async def activate_email_automation(
    automation_id: str,
    payload: Optional[ActivateRequest] = None,
    user_id: str = Depends(get_current_user_id),
):

    supabase = get_supabase()

    campaign = (
        supabase
        .table("email_automations")
        .select("id, email_subject, email_content")
        .eq("id", automation_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not campaign.data:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found",
        )

    row = campaign.data[0]

    schedule_at = payload.schedule_at if payload else None

    # ========================================================
    # SCHEDULED — the background scheduler will bulk-send
    # ========================================================

    if schedule_at:

        result = (
            supabase
            .table("email_automations")
            .update(
                {
                    "status": "scheduled",
                    "schedule_at": schedule_at.isoformat(),
                }
            )
            .eq("id", automation_id)
            .eq("user_id", user_id)
            .execute()
        )

        return {
            "success": True,
            "mode": "scheduled",
            "automation": result.data[0],
        }

    # ========================================================
    # IMMEDIATE — bulk-send to all customers right now
    # ========================================================

    subject = (row.get("email_subject") or "").strip()
    content = (row.get("email_content") or "").strip()

    if not subject or not content:

        raise HTTPException(
            status_code=400,
            detail=(
                "Generate the email content before "
                "sending this campaign."
            ),
        )

    try:

        outcome = await asyncio.to_thread(
            send_campaign_bulk,
            subject=subject,
            content=content,
            user_id=user_id,
            automation_id=automation_id,
        )

    except Exception as exc:

        print("========== ACTIVATE SEND ERROR ==========")
        print(repr(exc))
        print("=========================================")

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )

    try:

        supabase.table("email_automations").update(
            {"status": "sent"}
        ).eq("id", automation_id).eq("user_id", user_id).execute()

    except Exception as status_exc:

        print(f"[activate] could not mark campaign as sent: {status_exc}")

    try:

        supabase.table("email_automations").update(
            {
                "last_sent_at": datetime.now(timezone.utc).isoformat(),
                "sent_count": outcome["sent_count"],
            }
        ).eq("id", automation_id).eq("user_id", user_id).execute()

    except Exception as stats_exc:

        print(f"[activate] could not write send stats: {stats_exc}")

    return {
        "success": True,
        "mode": "sent",
        "send_result": outcome,
    }


# ============================================================
# PAUSE
# ============================================================

@router.post("/{automation_id}/pause")
async def pause_email_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):

    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .update(
            {
                "status": "paused"
            }
        )
        .eq("id", automation_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not result.data:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found",
        )

    return result.data[0]