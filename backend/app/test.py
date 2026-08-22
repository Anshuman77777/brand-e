import os
import httpx

token = os.getenv("INSTAGRAM_ACCESS_TOKEN")
ig_id = os.getenv("INSTAGRAM_BUSINESS_ID") or os.getenv("INSTAGRAM_ACCOUNT_ID")

url = f"https://graph.instagram.com/v21.0/{ig_id}"

params = {
    "fields": "id,username",
    "access_token": token
}

response = httpx.get(url, params=params)

print("STATUS:", response.status_code)
print("RESPONSE:", response.json())