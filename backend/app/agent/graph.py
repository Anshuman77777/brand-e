from __future__ import annotations

from enum import Enum
from typing import Any, TypedDict

from langchain.agents import create_agent
from langchain_core.messages import HumanMessage
from langchain_groq import ChatGroq
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from app.agent.tools import TOOLS
from app.core.config import GROQ_CLASSIFIER_MODEL, GROQ_MODEL
from app.repositories.instagram_accounts import get_by_business_id
from app.repositories.prompts import get_by_user_id


IRRELEVANT_RESPONSE = "please ask relevant questions"
NOTIFY_RESPONSE = "a human will get back to you"


class MessageClassification(str, Enum):
    RELEVANT = "relevant"
    IRRELEVANT = "irrelevant"
    NOTIFY = "notify"


class ClassificationResult(BaseModel):
    classification: MessageClassification = Field(
        description="Whether the message is relevant, irrelevant, or requires notification."
    )


class AgentState(TypedDict, total=False):
    message: str
    instagram_business_id: str
    user_id: str
    system_prompt: str
    notify_prompt: str
    about_me: str
    classification: MessageClassification
    response: str


def _extract_text(result: dict[str, Any]) -> str:
    for message in reversed(result.get("messages", [])):
        content = getattr(message, "content", None)
        if isinstance(content, str) and content.strip():
            return content.strip()
    return ""


def _load_context(state: AgentState) -> AgentState:
    account = get_by_business_id(state["instagram_business_id"])
    if not account:
        raise LookupError("No Instagram account is configured for this business ID.")

    prompts = get_by_user_id(account.user_id)
    if not prompts:
        raise LookupError("No prompt settings are configured for this user.")

    return {
        "user_id": account.user_id,
        "system_prompt": prompts.system_prompt,
        "notify_prompt": prompts.notify_prompt,
        "about_me": prompts.about_me,
    }


async def _classify_message(state: AgentState, classifier: Any) -> AgentState:
    classifier_prompt = (
        "Classify the user's message as exactly one of relevant, irrelevant, or notify.\n"
        "A message is relevant when it relates to the business, the current conversation, "
        "or ordinary conversation. Greetings, acknowledgements, follow-ups, thanks, and "
        "small talk such as 'Hi' are relevant.\n"
        "A message is irrelevant only when it is clearly about a topic unrelated to the "
        "business or current conversation. Do not classify a message as irrelevant merely "
        "because it is short, informal, or not a direct business question.\n"
        "Classify a message as notify only when it matches the notification guidance and "
        "requires a human's attention. If notify does not apply, choose relevant or "
        "irrelevant using the rules above.\n\n"
        f"ABOUT ME:\n{state.get('about_me', '')}\n\n"
        f"NOTIFY GUIDANCE:\n{state.get('notify_prompt', '')}\n\n"
        f"USER MESSAGE:\n{state['message']}\n\n"
        "Examples:\n"
        "- 'Hi' -> relevant\n"
        "- 'Thanks!' -> relevant\n"
        "- 'Can you tell me about your products?' -> relevant\n"
        "- A question about an unrelated subject, such as a sports score, -> irrelevant"
    )
    result = await classifier.ainvoke([HumanMessage(content=classifier_prompt)])
    return {"classification": result.classification}


def _route_classification(state: AgentState) -> str:
    return state["classification"].value


def _irrelevant_response(_: AgentState) -> AgentState:
    return {"response": IRRELEVANT_RESPONSE}


def notify_human(notify_prompt: str) -> str:
    del notify_prompt
    return NOTIFY_RESPONSE


def _notify_response(state: AgentState) -> AgentState:
    return {"response": notify_human(state.get("notify_prompt", ""))}


async def _relevant_response(state: AgentState, response_llm: Any) -> AgentState:
    response_agent = create_agent(
        model=response_llm,
        tools=TOOLS,
        system_prompt=state.get("system_prompt", ""),
    )
    result = await response_agent.ainvoke(
        {"messages": [{"role": "user", "content": state["message"]}]},
        config={"recursion_limit": 10},
    )
    return {"response": _extract_text(result)}


class InstagramAgentGraph:
    def __init__(
        self,
        api_key: str,
        response_model: str = GROQ_MODEL,
        classifier_model: str = GROQ_CLASSIFIER_MODEL,
        **kwargs: Any,
    ) -> None:
        if not api_key:
            raise ValueError("GROQ_API_KEY is required for the agent.")

        model_options = {
            "temperature": kwargs.get("temperature", 0),
            "max_tokens": kwargs.get("max_tokens", 256),
            "timeout": kwargs.get("timeout", 10),
            "max_retries": kwargs.get("max_retries", 0),
        }
        classifier_llm = ChatGroq(
            api_key=api_key,
            model=classifier_model,
            **model_options,
        )
        classifier = classifier_llm.with_structured_output(ClassificationResult)

        response_llm = ChatGroq(
            api_key=api_key,
            model=response_model,
            **model_options,
        )

        async def classify_message(state: AgentState) -> AgentState:
            return await _classify_message(state, classifier)

        async def relevant_response(state: AgentState) -> AgentState:
            return await _relevant_response(state, response_llm)

        graph = StateGraph(AgentState)
        graph.add_node("load_context", _load_context)
        graph.add_node("classify_message", classify_message)
        graph.add_node("irrelevant_response", _irrelevant_response)
        graph.add_node("notify_response", _notify_response)
        graph.add_node("relevant_response", relevant_response)
        graph.add_edge(START, "load_context")
        graph.add_edge("load_context", "classify_message")
        graph.add_conditional_edges(
            "classify_message",
            _route_classification,
            {
                "relevant": "relevant_response",
                "irrelevant": "irrelevant_response",
                "notify": "notify_response",
            },
        )
        graph.add_edge("relevant_response", END)
        graph.add_edge("irrelevant_response", END)
        graph.add_edge("notify_response", END)
        self.graph = graph.compile()

    async def generate(self, message: str, instagram_business_id: str) -> str:
        result = await self.graph.ainvoke(
            {
                "message": message,
                "instagram_business_id": instagram_business_id,
            }
        )
        return result.get("response", "")