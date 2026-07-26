import requests
from app.core.config import ACCESS_TOKEN, INSTAGRAM_BUSINESS_ID


def send_message(recipient_id: str, text: str):
    """Send a message via Instagram API."""
    print('hit')
    
    url = f"https://graph.instagram.com/v23.0/{INSTAGRAM_BUSINESS_ID}/messages"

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
