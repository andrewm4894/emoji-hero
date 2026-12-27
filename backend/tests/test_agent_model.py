"""The configured model and reasoning effort reach the provider request."""

import json

import httpx
import pytest
from openai import AsyncOpenAI
from pydantic_ai import Agent

from app.agent import build_model
from app.config import Settings


def test_defaults():
    defaults = Settings.model_fields
    assert defaults["openrouter_model"].default == "openai/gpt-6-luna"
    assert defaults["openrouter_reasoning_effort"].default == "none"


@pytest.mark.parametrize(
    ("effort", "expected"),
    [("none", {"effort": "none"}), ("low", {"effort": "low"}), ("", None)],
)
def test_model_and_reasoning_effort_are_sent(effort, expected):
    sent = {}

    def handler(request):
        sent.update(json.loads(request.content))
        return httpx.Response(
            200,
            json={
                "id": "x",
                "object": "chat.completion",
                "created": 0,
                "model": "m",
                "choices": [
                    {
                        "index": 0,
                        "finish_reason": "stop",
                        "message": {"role": "assistant", "content": "ok"},
                    }
                ],
            },
        )

    client = AsyncOpenAI(
        api_key="test",
        base_url="https://example.test",
        http_client=httpx.AsyncClient(transport=httpx.MockTransport(handler)),
    )
    config = Settings(
        _env_file=None,
        openrouter_model="test/model",
        openrouter_reasoning_effort=effort,
    )
    probe = build_model(config, client)
    Agent(probe).run_sync("hi")
    assert sent["model"] == "test/model"
    assert sent.get("reasoning") == expected
