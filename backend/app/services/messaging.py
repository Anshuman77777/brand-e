import requests


def send_message(recipient_id: str, text: str, access_token: str, instagram_business_id: str):
    """Send a message via Instagram API."""
    url = f"https://graph.instagram.com/v23.0/{instagram_business_id}/messages"

    headers = {
        "Authorization": f"Bearer {access_token}",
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


def send_typing_action(
    recipient_id: str,
    access_token: str,
    instagram_business_id: str,
    sender_action: str = "typing_on",
):
    """Send a typing indicator via the Instagram messaging API."""
    url = f"https://graph.instagram.com/v23.0/{instagram_business_id}/messages"

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "recipient": {
            "id": recipient_id,
        },
        "sender_action": sender_action,
    }

    print(f"send_typing_action recipient_id={recipient_id} sender_action={sender_action}")
    r = requests.post(url, headers=headers, json=payload)
    print(r.status_code)
    print(r.text)
    return {"status_code": r.status_code, "body": r.text}


def delete_comment(comment_id: str, access_token: str):
    """Delete an Instagram comment by ID."""
    url = f"https://graph.instagram.com/{comment_id}"

    headers = {
        "Authorization": f"Bearer {access_token}",
    }

    r = requests.delete(url, headers=headers)
    print("delete_comment status:", r.status_code)
    print(r.text)
    return {"status_code": r.status_code, "body": r.text}
