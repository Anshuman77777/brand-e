from __future__ import annotations

from typing import Any

from app.agent.graph import InstagramAgentGraph
from app.core.config import GROQ_MODEL


class AgentLLMProvider:
    def __init__(
        self,
        api_key: str | None,
        model: str | None = None,
        **kwargs: Any,
    ) -> None:
        self.graph = InstagramAgentGraph(
            api_key=api_key or "",
            response_model=model or GROQ_MODEL,
            **kwargs,
        )

    async def generate(
        self,
        prompt: str,
        instagram_business_id: str,
        instagram_user_id: str | None = None,
    ) -> str:
        return await self.graph.generate(
            prompt,
            instagram_business_id,
            instagram_user_id,
        )
