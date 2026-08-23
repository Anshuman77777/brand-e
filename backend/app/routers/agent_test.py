import traceback

from fastapi import APIRouter, HTTPException, Query

from app.agent.llm_provider import AgentLLMProvider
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
