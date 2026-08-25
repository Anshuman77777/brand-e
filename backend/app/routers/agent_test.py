import traceback

from fastapi import APIRouter, HTTPException, Query

from app.agent.llm_provider import AgentLLMProvider
from app.analytics.instagram_analytics import (
    InstagramContentClassification,
    classify_instagram_content,
)
from app.core.config import GROQ_API_KEY, GROQ_MODEL

router = APIRouter(prefix="/agent", tags=["agent"])


@router.get("/")
async def agent_test(
    prompt: str = Query("Hello from /agent", description="Prompt text to send to GROQ"),
    instagram_business_id: str = Query(..., description="Instagram business ID"),
):
    provider = AgentLLMProvider(api_key=GROQ_API_KEY, model=GROQ_MODEL)
    try:
        response = await provider.generate(prompt, instagram_business_id)
    except Exception as exc:
        tb = traceback.format_exc()
        raise HTTPException(status_code=500, detail=f"Agent error: {exc}\n{tb}")

    return {"prompt": prompt, "response": response}


@router.get(
    "/instagram-analytics",
    response_model=InstagramContentClassification,
)
async def instagram_analytics_test(
    content: str = Query(..., min_length=1, description="Instagram message or comment to classify"),
):
    """Test Instagram sentiment and intent classification without a webhook event."""
    try:
        return classify_instagram_content(content)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Instagram analytics error: {exc}") from exc
