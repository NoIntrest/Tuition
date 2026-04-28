from functools import lru_cache
from json import JSONDecodeError, loads
from typing import Annotated, Any
from urllib.parse import urlsplit

from pydantic import AnyHttpUrl, Field, PostgresDsn, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


def _normalize_origin(value: str) -> str:
    return value.strip().rstrip("/")


def _origin_variants(origin: str) -> list[str]:
    normalized = _normalize_origin(origin)
    parsed = urlsplit(normalized)
    if not parsed.scheme or not parsed.netloc:
        return [normalized]

    hostname = parsed.hostname or ""
    if hostname in {"localhost", "127.0.0.1"}:
        return [normalized]

    variant_hostname = hostname[4:] if hostname.startswith("www.") else f"www.{hostname}"
    port = f":{parsed.port}" if parsed.port else ""
    variant = f"{parsed.scheme}://{variant_hostname}{port}"
    return list(dict.fromkeys([normalized, variant]))


class Settings(BaseSettings):
    app_name: str = "Python Bootcamp Registration Platform"
    environment: str = "development"
    debug: bool = False
    api_prefix: str = "/api"

    database_url: PostgresDsn = Field(alias="DATABASE_URL")
    supabase_url: AnyHttpUrl = Field(alias="SUPABASE_URL")
    supabase_key: str = Field(alias="SUPABASE_KEY")
    supabase_invoice_bucket: str = "invoices"

    razorpay_key_id: str = Field(alias="RAZORPAY_KEY_ID")
    razorpay_key_secret: str = Field(alias="RAZORPAY_KEY_SECRET")
    course_prices_json: str = '{"python-bootcamp":299900}'

    smtp_host: str = "smtp-relay.brevo.com"
    smtp_port: int = 587
    smtp_login: str | None = Field(default=None, alias="SMTP_LOGIN")
    smtp_password: str | None = Field(default=None, alias="SMTP_PASSWORD")
    smtp_from_email: str = "admissions@example.com"
    smtp_from_name: str = "Python Bootcamp"
    smtp_timeout_seconds: int = 10
    brevo_api_key: str | None = Field(default=None, alias="BREVO_API_KEY")
    brevo_api_base_url: str = "https://api.brevo.com/v3"

    twilio_sid: str = Field(alias="TWILIO_SID")
    twilio_auth_token: str | None = Field(default=None, alias="TWILIO_AUTH_TOKEN")
    twilio_api_key: str | None = Field(default=None, alias="TWILIO_API_KEY")
    twilio_api_secret: str | None = Field(default=None, alias="TWILIO_API_SECRET")
    twilio_whatsapp_from: str = "whatsapp:+14155238886"
    twilio_messaging_service_sid: str | None = Field(default=None, alias="TWILIO_MESSAGING_SERVICE_SID")
    twilio_whatsapp_registration_content_sid: str | None = Field(
        default=None,
        alias="TWILIO_WHATSAPP_REGISTRATION_CONTENT_SID",
    )
    twilio_whatsapp_payment_content_sid: str | None = Field(
        default=None,
        alias="TWILIO_WHATSAPP_PAYMENT_CONTENT_SID",
    )

    admin_email: str = "admin@example.com"
    admin_password: str = Field(alias="ADMIN_PASSWORD")
    jwt_secret_key: str = Field(alias="JWT_SECRET_KEY")
    jwt_algorithm: str = "HS256"
    jwt_access_token_minutes: int = 60

    frontend_url: str = "http://localhost:3000"
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]
    invoice_output_dir: str = "generated/invoices"
    auto_create_tables: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
        populate_by_name=True,
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Any) -> list[str]:
        if isinstance(value, str):
            return [_normalize_origin(origin) for origin in value.split(",") if origin.strip()]
        return value

    @field_validator("frontend_url", mode="before")
    @classmethod
    def parse_frontend_url(cls, value: Any) -> Any:
        if isinstance(value, str):
            return _normalize_origin(value)
        return value

    @field_validator("debug", mode="before")
    @classmethod
    def parse_debug(cls, value: Any) -> bool:
        if isinstance(value, str) and value.lower() in {"release", "prod", "production"}:
            return False
        return value

    @model_validator(mode="after")
    def merge_frontend_origin(self) -> "Settings":
        merged_origins = list(dict.fromkeys(self.cors_origins + _origin_variants(self.frontend_url)))
        self.cors_origins = merged_origins
        return self

    @property
    def course_prices(self) -> dict[str, int]:
        try:
            data = loads(self.course_prices_json)
        except JSONDecodeError as exc:
            raise ValueError("COURSE_PRICES_JSON must be valid JSON") from exc
        if not isinstance(data, dict) or not data:
            raise ValueError("COURSE_PRICES_JSON must be a non-empty object")
        prices: dict[str, int] = {}
        for course, amount in data.items():
            if not isinstance(course, str) or not isinstance(amount, int) or amount <= 0:
                raise ValueError("Course prices must be positive integer paise values")
            prices[course] = amount
        return prices


@lru_cache
def get_settings() -> Settings:
    return Settings()
