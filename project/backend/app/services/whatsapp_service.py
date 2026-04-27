from twilio.rest import Client

from app.core.config import Settings


class WhatsAppService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = Client(settings.twilio_sid, settings.twilio_auth_token)

    def send_message(self, phone: str, body: str) -> None:
        to_phone = phone if phone.startswith("whatsapp:") else f"whatsapp:{phone}"
        self.client.messages.create(
            from_=self.settings.twilio_whatsapp_from,
            to=to_phone,
            body=body,
        )
