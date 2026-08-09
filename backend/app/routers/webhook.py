from fastapi import APIRouter, Query, Request
from fastapi.responses import PlainTextResponse
from app.core.config import VERIFY_TOKEN
from app.services.messaging import delete_comment, send_message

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
            if "messaging" in entry_item and isinstance(entry_item["messaging"], list):
                return await handle_dm(entry_item["messaging"][0])

            if "changes" in entry_item and isinstance(entry_item["changes"], list):
                change = entry_item["changes"][0]
                value = change.get("value", {})
                if change.get("field") == "comments" or value.get("item") == "comment" or "comment_id" in value:
                    return await handle_comment(value)

    return {"status": "ignored"}


async def handle_dm(event: dict):
    print("DM event:", event)
    if "message" not in event or "text" not in event["message"]:
        return {"status": "ignored"}

    sender_id = event["sender"]["id"]
    text = event["message"]["text"]
    print(f"DM from {sender_id}: {text}")

    send_message(sender_id, "Hello from FastAPI1!")
    return {"status": "ok"}


async def handle_comment(event: dict):
    print("Comment event:", event)
    comment_id = event.get("comment_id") or event.get("id")
    if comment_id:
        print(f"Deleting comment {comment_id}")
        delete_comment(comment_id)

    return {"status": "ok"}
