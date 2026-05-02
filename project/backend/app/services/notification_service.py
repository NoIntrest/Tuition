import logging
from pathlib import Path

from app.core.config import Settings
from app.services.email_service import EmailService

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
        course_name: str,
    ) -> None:
        try:
            EmailService(self.settings).send_email(
                to_email=email,
                subject=f"{course_name} registration received",
                body=(
                    f"Hi {name},\n\n"
                    f"Your registration for {course_name} has been received. "
                    "Please complete payment to confirm your seat. "
                    "After payment, your invoice will be sent to this email address.\n\n"
                    "Thank you."
                ),
            )
        except Exception as exc:
            logger.exception(
                "Registration email failed for student_id=%s: %s",
                student_id,
                exc,
            )

    def send_payment_notifications(
        self,
        *,
        student_id: str,
        name: str,
        email: str,
        course_name: str,
        invoice_url: str,
        attachment_path: Path,
    ) -> None:
        try:
            EmailService(self.settings).send_email(
                to_email=email,
                subject=f"{course_name} payment confirmed",
                body=(
                    f"Hi {name},\n\n"
                    f"Your payment for {course_name} is confirmed. Your invoice is attached.\n\n"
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
