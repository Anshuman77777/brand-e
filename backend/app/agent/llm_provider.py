from __future__ import annotations

from typing import Any

from langchain.agents import create_agent
from langchain_groq import ChatGroq

from app.agent.tools import TOOLS
from app.core.config import GROQ_MODEL


class AgentLLMProvider:
    def __init__(
        self,
        api_key: str | None,
        model: str | None = None,
        **kwargs: Any,
    ) -> None:
        self.api_key = api_key
        self.model = model or GROQ_MODEL

        if not self.api_key:
            raise ValueError("GROQ_API_KEY is required for the agent.")

        self.llm = ChatGroq(
            api_key=self.api_key,
            model=self.model,
            temperature=kwargs.get("temperature", 0),
            max_tokens=kwargs.get("max_tokens", 256),
            timeout=kwargs.get("timeout", 10),
            max_retries=kwargs.get("max_retries", 0),
        )

        self.agent = create_agent(
            model=self.llm,
            tools=TOOLS,
           system_prompt = """
            You are a helpful general-purpose assistant.

            You have access to tools. Use them whenever they are necessary
            to answer the user's request accurately.

            After receiving tool results:
            - Use the results to answer the user's original request.
            - Do not merely describe or summarize the tool execution.
            - Do not mention that a tool was used unless the user asks.
            - Do not mention implementation details, hardcoded data, APIs,
            tool limitations, or internal reasoning.
            - Do not introduce unrelated topics.
            - Do not ask a follow-up question if the user's request can already
            be answered.
            - Do not call another tool unless additional information is actually
            required.
            - Give the most direct and useful answer possible.
""",
        )

    def _should_use_tools(self, prompt: str) -> bool:
        lowered = prompt.lower()

        return any(
            keyword in lowered
            for keyword in [
                "weather",
                "timezone",
                "time zone",
                "temperature",
            ]
        )

    async def generate(self, prompt: str, **kwargs: Any) -> str:
        # if not self._should_use_tools(prompt):
        #     return (
        #         "I can help with simple weather or timezone questions. "
        #         "Ask me about weather or time zones and I'll use the available tools."
        #     )

        try:
            result = await self.agent.ainvoke(
                {
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt,
                        }
                    ]
                },
                config={
                    "recursion_limit": 10,
                },
            )

            messages = result.get("messages", [])

            for i, message in enumerate(messages):
                print(f"\n--- MESSAGE {i} ---")
                print("TYPE:", type(message).__name__)
                print("CONTENT:", repr(message.content))
                print(
                    "TOOL CALLS:",
                    getattr(message, "tool_calls", None),
                )

            # Return the last textual response.
            for message in reversed(messages):
                content = getattr(message, "content", None)

                if isinstance(content, str) and content.strip():
                    return content.strip()

            return ""

        except Exception as exc:
            if "tool call validation failed" in str(exc).lower():
                return (
                    "I can only answer simple weather or timezone "
                    "questions with the available tools."
                )

            raise