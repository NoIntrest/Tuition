from json import dumps
import re

from twilio.base.exceptions import TwilioRestException
from twilio.rest import Client

from app.core.config import Settings


class WhatsAppService:
    SANDBOX_FROM = "whatsapp:+14155238886"
    OUTSIDE_WINDOW_ERROR_CODE = 63016
    SANDBOX_JOIN_REQUIRED_ERROR_CODE = 63015

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        if settings.twilio_api_key and settings.twilio_api_secret:
            self.client = Client(
                settings.twilio_api_key,
                settings.twilio_api_secret,
                settings.twilio_sid,
            )
        elif settings.twilio_auth_token:
            self.client = Client(settings.twilio_sid, settings.twilio_auth_token)
        else:
            raise RuntimeError(
                "Set either TWILIO_API_KEY and TWILIO_API_SECRET, or TWILIO_AUTH_TOKEN"
            )

    @staticmethod
    def _normalize_whatsapp_phone(phone: str) -> str:
        raw_phone = phone.strip()
        if raw_phone.startswith("whatsapp:"):
            raw_phone = raw_phone.removeprefix("whatsapp:")

        normalized = re.sub(r"[\s\-()]", "", raw_phone)
        if not normalized.startswith("+"):
            raise ValueError("WhatsApp phone number must include country code, for example +919876543210")
        return f"whatsapp:{normalized}"

    def _is_sandbox_sender(self) -> bool:
        return self.settings.twilio_whatsapp_from.strip() == self.SANDBOX_FROM

    def send_template(
        self,
        *,
        phone: str,
        content_sid: str,
        content_variables: dict[int, str] | None = None,
    ) -> None:
        if not self.settings.twilio_messaging_service_sid:
            raise RuntimeError(
                "TWILIO_MESSAGING_SERVICE_SID is required when sending WhatsApp templates in production."
            )

        to_phone = self._normalize_whatsapp_phone(phone)
        payload: dict[str, str] = {
            "to": to_phone,
            "messaging_service_sid": self.settings.twilio_messaging_service_sid,
            "content_sid": content_sid,
        }
        if content_variables:
            payload["content_variables"] = dumps({str(key): value for key, value in content_variables.items()})

        try:
            self.client.messages.create(**payload)
        except TwilioRestException as exc:
            self._raise_clear_error(exc)

    def send_message(self, phone: str, body: str) -> None:
        to_phone = self._normalize_whatsapp_phone(phone)
        try:
            self.client.messages.create(
                from_=self.settings.twilio_whatsapp_from,
                to=to_phone,
                body=body,
            )
        except TwilioRestException as exc:
            self._raise_clear_error(exc)

    def _raise_clear_error(self, exc: TwilioRestException) -> None:
        error_code = getattr(exc, "code", None)
        if self._is_sandbox_sender() and error_code == self.SANDBOX_JOIN_REQUIRED_ERROR_CODE:
            raise RuntimeError(
                "Twilio WhatsApp Sandbox can only message numbers that have joined the sandbox. "
                "Ask the recipient to send the sandbox join code to +14155238886 first, or switch "
                "to an approved production WhatsApp sender."
            ) from exc

        if error_code == self.OUTSIDE_WINDOW_ERROR_CODE:
            raise RuntimeError(
                "This WhatsApp message is outside the 24-hour customer service window. "
                "Use an approved WhatsApp template with ContentSid for production notifications."
            ) from exc

        raise exc
