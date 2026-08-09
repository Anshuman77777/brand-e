from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

from app.core.config import GROQ_API_KEY, GROQ_MODEL


class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, prompt: str, **kwargs: Any) -> str:
        ...


class GROQLLMProvider(LLMProvider):
    def __init__(self, api_key: str | None, model: str | None = None, **kwargs: Any) -> None:
        self.api_key = api_key
        self.model = model or GROQ_MODEL
        if not self.api_key:
            raise ValueError("GROQ_API_KEY is required for the agent.")

        self.llm = ChatGroq(
            api_key=self.api_key,
            model=self.model,
            temperature=kwargs.get("temperature", 0),
            max_tokens=kwargs.get("max_tokens", 256),
            timeout=kwargs.get("timeout", 30),
            max_retries=kwargs.get("max_retries", 2),
        )

    async def generate(self, prompt: str, **kwargs: Any) -> str:
        if not self.api_key:
            raise ValueError("GROQ_API_KEY is required for the agent.")

        messages = []
        system_prompt = kwargs.get("system_prompt")
        if system_prompt:
            messages.append(SystemMessage(content=system_prompt))
        messages.append(HumanMessage(content=prompt))

        response = await self.llm.ainvoke(messages)
        content = getattr(response, "content", None)

        if isinstance(content, list):
            text_parts = []
            for item in content:
                if isinstance(item, dict):
                    text = item.get("text")
                    if isinstance(text, str):
                        text_parts.append(text)
                elif isinstance(item, str):
                    text_parts.append(item)
            return " ".join(text_parts).strip() if text_parts else str(response)

        if isinstance(content, str):
            return content.strip()

        return str(response)