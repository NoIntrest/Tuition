from twilio.rest import Client

from app.core.config import Settings


class WhatsAppService:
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

    def send_message(self, phone: str, body: str) -> None:
        to_phone = phone if phone.startswith("whatsapp:") else f"whatsapp:{phone}"
        self.client.messages.create(
            from_=self.settings.twilio_whatsapp_from,
            to=to_phone,
            body=body,
        )
