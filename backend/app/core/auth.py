import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client, create_client

load_dotenv()

security = HTTPBearer()
_auth_client: Optional[Client] = None


def get_auth_client() -> Client:
    global _auth_client
    if _auth_client is None:
        supabase_url = os.getenv("SUPABASE_URL")
        publishable_key = os.getenv("SUPABASE_PUBLISHABLE_KEY")
        if not supabase_url or not publishable_key:
            raise HTTPException(status_code=503, detail="Supabase auth is not configured")
        _auth_client = create_client(supabase_url, publishable_key)
    return _auth_client


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    try:
        client = get_auth_client()
        response = client.auth.get_user(credentials.credentials)
        if not response.user:
            raise ValueError("No authenticated user")
        return str(response.user.id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
        ) from exc
