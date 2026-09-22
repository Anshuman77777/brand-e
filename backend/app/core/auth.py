import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client, create_client


# ============================================================
# ENVIRONMENT
# ============================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )
)

# backend/backend.env
load_dotenv(os.path.join(BASE_DIR, "backend.env"))

# Also load normal .env if present
load_dotenv()


# ============================================================
# AUTH
# ============================================================

security = HTTPBearer()

_auth_client: Optional[Client] = None


def get_auth_client() -> Client:
    """
    Create and cache the Supabase client used to validate
    the access token sent by the frontend.
    """

    global _auth_client

    if _auth_client is None:

        supabase_url = os.getenv("SUPABASE_URL")
        publishable_key = os.getenv("SUPABASE_PUBLISHABLE_KEY")

        if not supabase_url:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="SUPABASE_URL is not configured",
            )

        if not publishable_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="SUPABASE_PUBLISHABLE_KEY is not configured",
            )

        _auth_client = create_client(
            supabase_url,
            publishable_key,
        )

    return _auth_client


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    """
    Validate the Supabase access token sent by the frontend
    and return the authenticated user's ID.
    """

    token = credentials.credentials

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
        )

    try:

        client = get_auth_client()

        response = client.auth.get_user(token)

        if response is None or response.user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired authentication token",
            )

        return str(response.user.id)

    except HTTPException:
        raise

    except Exception as exc:

        # Print the REAL Supabase error in the backend terminal
        # so we can diagnose authentication problems.
        print(
            "================ SUPABASE AUTH ERROR ================"
        )
        print(repr(exc))
        print(
            "======================================================"
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
        ) from exc