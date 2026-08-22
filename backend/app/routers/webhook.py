import asyncio

from fastapi import APIRouter, Query, Request
from fastapi.responses import PlainTextResponse
from app.agent.llm_provider import AgentLLMProvider
from app.core.config import GROQ_API_KEY, GROQ_MODEL, VERIFY_TOKEN
from app.repositories.instagram_accounts import get_by_business_id
from app.services.messaging import delete_comment, send_message, send_typing_action
from app.utils.comment_moderation import has_moderation_rule_match

router = APIRouter()


@router.get("/")
async def home():
    return {"status": "running"}


@router.get("/webhook")
async def verify(
    hub_mode: str = Query(alias="hub.mode"),
    hub_verify_token: str = Query(alias="hub.verify_token"),
    hub_challenge: str = Query(alias="hub.challenge"),
):
    """Webhook verification endpoint."""
    if hub_mode == "subscribe" and hub_verify_token == VERIFY_TOKEN:
        return PlainTextResponse(hub_challenge)

    return PlainTextResponse("Forbidden", status_code=403)


@router.post("/webhook")
async def webhook(request: Request):
    """Webhook handler for incoming events."""
    body = await request.json()
    return await dispatch_webhook_event(body)


async def dispatch_webhook_event(body: dict):
    print("Webhook event received:", body)

    entry = body.get("entry")
    if isinstance(entry, list):
        for entry_item in entry:
            instagram_business_id = entry_item.get("id")
            if not instagram_business_id:
                print("Webhook entry missing Instagram business ID; skipping")
                continue

            if "messaging" in entry_item and isinstance(entry_item["messaging"], list):
                return await handle_dm(entry_item["messaging"][0], instagram_business_id)

            if "changes" in entry_item and isinstance(entry_item["changes"], list):
                change = entry_item["changes"][0]
                value = change.get("value", {})
                if change.get("field") == "comments" or value.get("item") == "comment" or "comment_id" in value:
                    return await handle_comment(value, instagram_business_id)

    return {"status": "ignored"}


async def handle_dm(event: dict, instagram_business_id: str):
    print("DM event:", event)
    if "message" not in event or "text" not in event["message"]:
        return {"status": "ignored"}

    account = await asyncio.to_thread(get_by_business_id, instagram_business_id)
    if not account:
        print(f"No Instagram account configured for business ID {instagram_business_id}")
        return {"status": "ignored"}

    sender_id = event["sender"]["id"]
    text = event["message"]["text"]
    print(f"DM from {sender_id}: {text}")

    provider = AgentLLMProvider(api_key=GROQ_API_KEY, model=GROQ_MODEL)
    await asyncio.to_thread(
        send_typing_action,
        sender_id,
        account.access_token,
        account.instagram_business_id,
    )
    try:
        response = await provider.generate(text)
    except Exception as exc:
        print("Agent error:", exc)
        response = (
            "Sorry, I couldn't process your message right now. "
            "Please try again later."
        )
    finally:
        await asyncio.to_thread(
            send_typing_action,
            sender_id,
            account.access_token,
            account.instagram_business_id,
            sender_action="typing_off",
        )

    await asyncio.to_thread(
        send_message,
        sender_id,
        response,
        account.access_token,
        account.instagram_business_id,
    )
    return {"status": "ok"}


async def handle_comment(event: dict, instagram_business_id: str):
    print("Comment event:", event)
    asyncio.create_task(process_comment_moderation_and_delete(event, instagram_business_id))

    return {"status": "ok"}


async def process_comment_moderation_and_delete(event: dict, instagram_business_id: str):
    comment_id = event.get("comment_id") or event.get("id")
    comment_text = event.get("message") or event.get("text") or event.get("comment_text") or ""

    if not comment_id:
        print("Comment event missing comment_id; skipping delete check")
        return

    account = await asyncio.to_thread(get_by_business_id, instagram_business_id)
    if not account:
        print(f"No Instagram account configured for business ID {instagram_business_id}")
        return

    print(f"Checking moderation for comment {comment_id}: {comment_text!r}")
    should_delete = await asyncio.to_thread(has_moderation_rule_match, comment_text)
    print(f"Moderation result for {comment_id}: {should_delete}")

    if should_delete:
        print(f"Deleting comment {comment_id}")
        await asyncio.to_thread(delete_comment, comment_id, account.access_token)
    else:
        print(f"Keeping comment {comment_id}")
