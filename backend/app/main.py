from fastapi import FastAPI, Query
from fastapi.responses import PlainTextResponse
from fastapi import Request
import requests
from dotenv import load_dotenv
import os
app = FastAPI()

#####
load_dotenv()
ACCESS_TOKEN = os.getenv("INSTAGRAM_ACCESS_TOKEN")
##
print(ACCESS_TOKEN)
def send_message(recipient_id: str, text: str):
    print('hit')
    IG_USER_ID = os.getenv("INSTAGRAM_BUSINESS_ID")

    url = f"https://graph.instagram.com/v23.0/{IG_USER_ID}/messages"

    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }

    payload = {
        "recipient": {
            "id": recipient_id
        },
        "message": {
            "text": text
        }
    }

    r = requests.post(url, headers=headers, json=payload)

    print(r.status_code)
    print(r.text)
#####
VERIFY_TOKEN = os.getenv("SECRET_TOKEN")


@app.get("/")
async def home():
    return {"status": "running"}


@app.get("/webhook")
async def verify(
    hub_mode: str = Query(alias="hub.mode"),
    hub_verify_token: str = Query(alias="hub.verify_token"),
    hub_challenge: str = Query(alias="hub.challenge"),
):
    if hub_mode == "subscribe" and hub_verify_token == VERIFY_TOKEN:
        return PlainTextResponse(hub_challenge)

    return PlainTextResponse("Forbidden", status_code=403)


@app.post("/webhook")
async def webhook(request: Request):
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