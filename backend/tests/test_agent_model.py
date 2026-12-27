"""The configured model and reasoning effort reach the provider request."""

import json

import httpx
from openai import AsyncOpenAI
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.providers.openai import OpenAIProvider

from app.agent import model
from app.config import Settings


def test_defaults():
    defaults = Settings.model_fields
    assert defaults["openrouter_model"].default == "openai/gpt-6-luna"
    assert defaults["openrouter_reasoning_effort"].default == "none"


def test_reasoning_effort_is_sent():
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
    probe = OpenAIChatModel(
        model.model_name,
        provider=OpenAIProvider(openai_client=client),
        settings=model.settings,
    )
    Agent(probe).run_sync("hi")
    assert sent["model"] == "openai/gpt-6-luna"
    assert sent["reasoning"] == {"effort": "none"}
