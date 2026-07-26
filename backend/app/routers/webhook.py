from fastapi import APIRouter, Query, Request
from fastapi.responses import PlainTextResponse
from app.core.config import VERIFY_TOKEN
from app.services.messaging import send_message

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
    """Webhook handler for incoming messages."""
    print('Hit 2')
    body = await request.json()

    print(body)   # Keep this while developing

    msg = body["entry"][0]["messaging"][0]

    # Ignore non-message events
    if "message" not in msg:
        return {"status": "ignored"}

    # Ignore messages without text (images, stickers, etc.)
    if "text" not in msg["message"]:
        return {"status": "ignored"}

    sender_id = msg["sender"]["id"]
    text = msg["message"]["text"]

    print(f"{sender_id}: {text}")

    send_message(sender_id, "Hello from FastAPI1!")

    return {"status": "ok"}
