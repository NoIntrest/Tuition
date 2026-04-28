import logging
from pathlib import Path

from app.core.config import Settings
from app.services.email_service import EmailService
from app.services.whatsapp_service import WhatsAppService

logger = logging.getLogger(__name__)


class NotificationService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def send_registration_notifications(
        self,
        *,
        student_id: str,
        name: str,
        email: str,
        phone: str,
    ) -> None:
        try:
            EmailService(self.settings).send_email(
                to_email=email,
                subject="Python Bootcamp registration received",
                body=(
                    f"Hi {name},\n\n"
                    "Your Python Bootcamp registration has been received. "
                    "Please complete payment to confirm your seat.\n\n"
                    "Thank you."
                ),
            )
        except Exception as exc:
            logger.exception(
                "Registration email failed for student_id=%s: %s",
                student_id,
                exc,
            )

        try:
            whatsapp = WhatsAppService(self.settings)
            if self.settings.twilio_whatsapp_registration_content_sid:
                whatsapp.send_template(
                    phone=phone,
                    content_sid=self.settings.twilio_whatsapp_registration_content_sid,
                    content_variables={1: name},
                )
            else:
                whatsapp.send_message(
                    phone,
                    f"Hi {name}, your registration has been received. Complete payment to confirm your seat.",
                )
        except Exception as exc:
            logger.exception(
                "Registration WhatsApp failed for student_id=%s from=%s to=%s: %s",
                student_id,
                self.settings.twilio_whatsapp_from,
                phone,
                exc,
            )

    def send_payment_notifications(
        self,
        *,
        student_id: str,
        name: str,
        email: str,
        phone: str,
        invoice_url: str,
        attachment_path: Path,
    ) -> None:
        try:
            EmailService(self.settings).send_email(
                to_email=email,
                subject="Python Bootcamp payment confirmed",
                body=(
                    f"Hi {name},\n\n"
                    "Your Python Bootcamp payment is confirmed. Your invoice is attached.\n\n"
                    f"Invoice URL: {invoice_url}\n"
                ),
                attachment_path=attachment_path,
            )
        except Exception as exc:
            logger.exception(
                "Payment success email failed for student_id=%s: %s",
                student_id,
                exc,
            )

        try:
            whatsapp = WhatsAppService(self.settings)
            if self.settings.twilio_whatsapp_payment_content_sid:
                whatsapp.send_template(
                    phone=phone,
                    content_sid=self.settings.twilio_whatsapp_payment_content_sid,
                    content_variables={1: name, 2: invoice_url},
                )
            else:
                whatsapp.send_message(
                    phone,
                    f"Hi {name}, your payment is confirmed. Invoice: {invoice_url}",
                )
        except Exception as exc:
            logger.exception(
                "Payment success WhatsApp failed for student_id=%s from=%s to=%s: %s",
                student_id,
                self.settings.twilio_whatsapp_from,
                phone,
                exc,
            )
