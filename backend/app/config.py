from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    model_config = {"env_file": ".env", "env_file_encoding": "utf-8", "extra": "ignore"}

    # OpenRouter
    openrouter_api_key: str = ""
    openrouter_model: str = "openai/gpt-6-luna"
    # Reasoning effort sent to OpenRouter. Empty uses the model's own default.
    openrouter_reasoning_effort: str = "none"

    # Tavily
    tavily_api_key: str = ""

    # PostHog OTEL
    posthog_api_key: str = ""
    posthog_otel_endpoint: str = "https://us.i.posthog.com/i/v0/ai/otel"
    posthog_host: str = "https://us.i.posthog.com"

    # App
    host: str = "0.0.0.0"
    port: int = 8000
    image_storage_dir: str = "/tmp/emoji-hero-images"
    max_image_age_seconds: int = 3600

    # Rate limits
    chat_rate_limit: str = "20/minute"
    download_rate_limit: str = "60/minute"


settings = Settings()
