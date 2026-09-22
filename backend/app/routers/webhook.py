import asyncio
import time

from fastapi import APIRouter, Query, Request
from fastapi.responses import PlainTextResponse
from app.agent.llm_provider import AgentLLMProvider
from app.analytics.instagram_users import run_instagram_user_analytics_safely
from app.core.config import GROQ_API_KEY, GROQ_MODEL, VERIFY_TOKEN
from app.repositories.instagram_accounts import get_by_business_id
from app.services.email_recipient_capture import (
    extract_emails,
    save_recipient_emails,
)
from app.services.messaging import delete_comment, send_message, send_typing_action
from app.utils.comment_moderation import has_moderation_rule_match

router = APIRouter()

_processed_message_ids: dict[str, float] = {}
_MESSAGE_DEDUP_TTL_SECONDS = 300
_MAX_PROCESSED_MESSAGE_IDS = 10000
_analytics_tasks: set[asyncio.Task] = set()


def _schedule_instagram_user_analytics(account, event: dict) -> None:
    task = asyncio.create_task(
        asyncio.to_thread(run_instagram_user_analytics_safely, account, event)
    )
    _analytics_tasks.add(task)
    task.add_done_callback(_analytics_tasks.discard)


async def _process_comment_analytics(event: dict, instagram_business_id: str) -> None:
    try:
        account = await asyncio.to_thread(get_by_business_id, instagram_business_id)
        if account:
            await asyncio.to_thread(
                run_instagram_user_analytics_safely,
                account,
                event,
            )
    except Exception:
        print("Instagram comment analytics failed")


def _schedule_instagram_analytics_for_business(
    event: dict, instagram_business_id: str
) -> None:
    task = asyncio.create_task(_process_comment_analytics(event, instagram_business_id))
    _analytics_tasks.add(task)
    task.add_done_callback(_analytics_tasks.discard)


def _is_duplicate_message(event: dict) -> bool:
    message_id = event.get("message", {}).get("mid")
    if not message_id:
        return False

    now = time.monotonic()
    expired_ids = [
        processed_id
        for processed_id, processed_at in _processed_message_ids.items()
        if now - processed_at > _MESSAGE_DEDUP_TTL_SECONDS
    ]
    for processed_id in expired_ids:
        _processed_message_ids.pop(processed_id, None)

    if message_id in _processed_message_ids:
        return True

    if len(_processed_message_ids) >= _MAX_PROCESSED_MESSAGE_IDS:
        oldest_id = min(_processed_message_ids, key=_processed_message_ids.get)
        _processed_message_ids.pop(oldest_id, None)

    _processed_message_ids[message_id] = now
    return False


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
    entry = body.get("entry")
    if isinstance(entry, list):
        for entry_item in entry:
            instagram_business_id = entry_item.get("id")
            if not instagram_business_id:
                print("Webhook entry missing Instagram business ID; skipping")
                continue

            if "messaging" in entry_item and isinstance(entry_item["messaging"], list):
                event = entry_item["messaging"][0]
                if event.get("message", {}).get("is_echo"):
                    _schedule_instagram_analytics_for_business(event, instagram_business_id)
                    print("Ignoring Instagram echo event")
                    continue
                if "text" not in event.get("message", {}):
                    print("Ignoring non-text Instagram messaging event")
                    continue
                if _is_duplicate_message(event):
                    print("Ignoring duplicate Instagram message event")
                    continue
                print("Instagram inbound message received")
                return await handle_dm(event, instagram_business_id)

            if "changes" in entry_item and isinstance(entry_item["changes"], list):
                change = entry_item["changes"][0]
                value = change.get("value", {})
                if change.get("field") == "comments" or value.get("item") == "comment" or "comment_id" in value:
                    return await handle_comment(value, instagram_business_id)

    return {"status": "ignored"}


async def handle_dm(event: dict, instagram_business_id: str):
    if "message" not in event or "text" not in event["message"]:
        return {"status": "ignored"}

    account = await asyncio.to_thread(get_by_business_id, instagram_business_id)
    if not account:
        print(f"No Instagram account configured for business ID {instagram_business_id}")
        return {"status": "ignored"}

    sender_id = event["sender"]["id"]
    text = event["message"]["text"]
    print(f"DM received from sender {sender_id}")

    # --------------------------------------------------------
    # Capture any email address shared in the DM so email
    # campaigns can be sent to this customer automatically.
    # --------------------------------------------------------
    try:
        emails = extract_emails(text)
        if emails:
            result = await asyncio.to_thread(
                save_recipient_emails,
                account.user_id,
                emails,
                name=sender_id,
            )
            print(
                f"Captured {result['inserted']} new email recipient(s) "
                f"from DM {sender_id}: {emails}"
            )
    except Exception as exc:
        print(f"Email capture from DM failed: {exc}")

    _schedule_instagram_user_analytics(account, event)

    provider = AgentLLMProvider(api_key=GROQ_API_KEY, model=GROQ_MODEL)
    await asyncio.to_thread(
        send_typing_action,
        sender_id,
        account.access_token,
        account.instagram_business_id,
    )
    try:
        response = await provider.generate(
            text,
            instagram_business_id=account.instagram_business_id,
            instagram_user_id=sender_id,
        )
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
    _schedule_instagram_analytics_for_business(event, instagram_business_id)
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
