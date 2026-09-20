import asyncio

from fastapi import APIRouter, Depends, HTTPException
from langchain_groq import ChatGroq

from app.core.auth import get_current_user_id
from app.core.config import GROQ_API_KEY, GROQ_MODEL
from app.services.embeddings import get_supabase_admin_client

from app.schemas.email_automation import (
    EmailAutomationCreate,
    EmailAutomationUpdate,
    EmailGenerateRequest,
)

from app.services.email import send_email
from app.services.email_campaign import (
    CAMPAIGN_TYPE_GUIDES,
    build_generation_prompt,
    classify_campaign_type,
    get_catalogue_products,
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
        # RETURN GENERATED CAMPAIGN
        # ====================================================

        return {
            "success": True,
            "subject": subject,
            "content": content,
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
# TEST EMAIL — SINGLE RECIPIENT
# ============================================================

@router.post("/test")
async def test_email(
    to_email: str,
    subject: str,
    content: str,
    user_id: str = Depends(get_current_user_id),
):

    try:

        result = send_email(
            to_email=to_email,
            subject=subject,
            html_content=content,
        )

        print(
            "========== EMAIL SENT =========="
        )

        print(
            f"To: {to_email}"
        )

        print(
            f"Subject: {subject}"
        )

        print(
            "================================"
        )

        return {
            "success": True,
            "message": "Test email sent successfully",
            "provider_response": result,
        }

    except Exception as exc:

        print(
            "========== EMAIL SMTP ERROR =========="
        )

        print(
            repr(exc)
        )

        print(
            "======================================="
        )

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


# ============================================================
# SEND CAMPAIGN TO ALL OPTED-IN LEADS
# ============================================================

@router.post("/send-campaign")
async def send_campaign(
    subject: str,
    content: str,
    user_id: str = Depends(get_current_user_id),
):

    # ========================================================
    # DEBUG — AUTHENTICATED USER
    # ========================================================

    print(
        "========== SEND CAMPAIGN USER =========="
    )

    print(
        "Authenticated user_id:",
        user_id
    )

    print(
        "========================================"
    )

    # ========================================================
    # SUPABASE
    # ========================================================

    supabase = get_supabase()

    # ========================================================
    # GET ELIGIBLE CUSTOMERS
    # ========================================================

    try:

        print(
            "========== LOOKING FOR EMAIL CUSTOMERS =========="
        )

        result = (
            supabase
            .table("leads")
            .select(
                "id, user_id, email, email_opt_in"
            )
            .eq("user_id", user_id)
            .eq("email_opt_in", True)
            .not_.is_("email", "null")
            .execute()
        )

        print(
            "Database result:",
            result.data
        )

        print(
            "=================================================="
        )

    except Exception as exc:

        print(
            "========== CUSTOMER QUERY ERROR =========="
        )

        print(
            repr(exc)
        )

        print(
            "==========================================="
        )

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve email customers.",
        )

    leads = result.data or []

    # ========================================================
    # NO CUSTOMERS
    # ========================================================

    if not leads:

        print(
            "========== NO ELIGIBLE CUSTOMERS =========="
        )

        print(
            "Authenticated user_id:",
            user_id
        )

        print(
            "No lead matched:"
        )

        print(
            "user_id = authenticated user"
        )

        print(
            "email_opt_in = true"
        )

        print(
            "email IS NOT NULL"
        )

        print(
            "==========================================="
        )

        raise HTTPException(
            status_code=404,
            detail=(
                "No opted-in customers with email addresses "
                "were found."
            ),
        )

    # ========================================================
    # SEND EMAIL TO EACH CUSTOMER
    # ========================================================

    sent = []
    failed = []

    for lead in leads:

        email = lead.get("email")

        if not email:
            continue

        email = email.strip()

        if not email:
            continue

        try:

            send_email(
                to_email=email,
                subject=subject,
                html_content=content,
            )

            sent.append(email)

            print(
                f"Email successfully sent to {email}"
            )

        except Exception as exc:

            print(
                f"Failed to send email to {email}: "
                f"{repr(exc)}"
            )

            failed.append(
                {
                    "email": email,
                    "error": str(exc),
                }
            )

    # ========================================================
    # RESPONSE
    # ========================================================

    print(
        "========== CAMPAIGN COMPLETE =========="
    )

    print(
        f"Total recipients: {len(leads)}"
    )

    print(
        f"Sent: {len(sent)}"
    )

    print(
        f"Failed: {len(failed)}"
    )

    print(
        "========================================"
    )

    return {
        "success": True,
        "total_recipients": len(leads),
        "sent_count": len(sent),
        "failed_count": len(failed),
        "sent": sent,
        "failed": failed,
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
# ACTIVATE
# ============================================================

@router.post("/{automation_id}/activate")
async def activate_email_automation(
    automation_id: str,
    user_id: str = Depends(get_current_user_id),
):

    supabase = get_supabase()

    result = (
        supabase
        .table("email_automations")
        .update(
            {
                "status": "active"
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