from __future__ import annotations

import json
import os
import threading
import time
import traceback
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


_file_lock = threading.Lock()


def _is_enabled(value: str | None) -> bool:
    return (value or "").strip().lower() in {"1", "true", "yes", "on"}


def _redact(value: Any) -> Any:
    if isinstance(value, dict):
        return {
            key: "[REDACTED]"
            if any(secret in key.lower() for secret in ("token", "api_key", "authorization"))
            else _redact(item)
            for key, item in value.items()
        }
    if isinstance(value, (list, tuple)):
        return [_redact(item) for item in value]
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    if hasattr(value, "model_dump"):
        return _redact(value.model_dump(mode="json"))
    if hasattr(value, "dict"):
        return _redact(value.dict())
    if hasattr(value, "content"):
        return {
            "type": type(value).__name__,
            "content": _redact(value.content),
            "tool_calls": _redact(getattr(value, "tool_calls", [])),
            "response_metadata": _redact(getattr(value, "response_metadata", {})),
        }
    return repr(value)


class AgentTrace:
    def __init__(self, file_path: str | os.PathLike[str]) -> None:
        self.trace_id = str(uuid.uuid4())
        self.started_at = datetime.now(timezone.utc).isoformat()
        self.started_monotonic = time.monotonic()
        self.file_path = Path(file_path)
        self.events: list[dict[str, Any]] = []

    def event(self, name: str, **details: Any) -> None:
        self.events.append(
            {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "name": name,
                "details": _redact(details),
            }
        )

    def finish(self, *, response: str | None = None, error: BaseException | None = None) -> None:
        record: dict[str, Any] = {
            "trace_id": self.trace_id,
            "started_at": self.started_at,
            "duration_ms": round((time.monotonic() - self.started_monotonic) * 1000, 2),
            "events": self.events,
        }
        if response is not None:
            record["response"] = response
        if error is not None:
            record["error"] = {
                "type": type(error).__name__,
                "message": str(error),
                "traceback": traceback.format_exception(error),
            }

        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        with _file_lock:
            self.file_path.write_text(
                json.dumps(_redact(record), indent=2, ensure_ascii=True),
                encoding="utf-8",
            )


def start_trace() -> AgentTrace | None:
    if not _is_enabled(os.getenv("AGENT_TRACE_ENABLED")):
        return None
    trace_directory = Path(os.getenv("AGENT_TRACE_DIR", "logs/agent_traces"))
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S.%fZ")
    file_path = trace_directory / f"agent_trace_{timestamp}_{uuid.uuid4().hex}.json"
    return AgentTrace(file_path)