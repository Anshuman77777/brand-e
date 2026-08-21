import os
import httpx

token = "IGAAWgGfmoxcBBZAFl4dnlqV3ZAUT2p4cFFFbWhCbVpFSktLb2pIVloybHltTHNMRms4TlR1ZAE9RRlJ1V0VwcmZA0WGhrMUpWb0Y2TFBRZAzlLcWZApYkxSUUFNUmpjam90eTd1bWlfdnB1SExpM0gwVEpTNHo5NDdGc0tUMTBleThkNAZDZD"
ig_id = 17841412480626462 

url = f"https://graph.facebook.com/v21.0/{ig_id}"

params = {
    "fields": "id,username",
    "access_token": token
}

response = httpx.get(url, params=params)

print("STATUS:", response.status_code)
print("RESPONSE:", response.json())