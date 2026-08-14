import csv
import logging
from datetime import datetime
from pathlib import Path
from tempfile import NamedTemporaryFile
from typing import Any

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
                subject=f"Action Required: Complete Your Registration for {course_name}",
                body=(
                    f"Dear {name},\n\n"
                    f"Thank you for registering for the {course_name}! We have successfully received your initial details.\n\n"
                    "To secure your seat and finalize your enrollment, please complete the payment process as soon as possible. "
                    "Once your payment is successfully processed, we will automatically send your official invoice and course access details to this email address.\n\n"
                    "If you have any questions or need assistance, please do not hesitate to reach out.\n\n"
                    "Best regards,\n"
                    "The TT Bootcamp Team"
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
        attachment_path: Path,
    ) -> None:
        try:
            EmailService(self.settings).send_email(
                to_email=email,
                subject=f"{course_name} payment confirmed",
                body=(
                    f"Hi {name},\n\n"
                    f"Your payment for {course_name} is confirmed. Your invoice is attached.\n\n"
                    "For privacy, invoice files are not shared on a public link.\n"
                ),
                attachment_path=attachment_path,
            )
        except Exception as exc:
            logger.exception(
                "Payment success email failed for student_id=%s: %s",
                student_id,
                exc,
            )

    def send_paid_students_report(
        self,
        *,
        recipient_email: str,
        paid_students: list[dict[str, Any]],
    ) -> None:
        report_path: Path | None = None
        try:
            report_path = self._build_paid_students_report(paid_students)
            EmailService(self.settings).send_email(
                to_email=recipient_email,
                subject="Paid students report",
                body=(
                    f"Attached is the latest paid students report.\n\n"
                    f"Total paid students: {len(paid_students)}\n"
                    f"Generated at: {datetime.now().strftime('%d %b %Y %I:%M %p')}\n"
                ),
                attachment_path=report_path,
            )
        except Exception as exc:
            logger.exception("Paid students report email failed for %s: %s", recipient_email, exc)
        finally:
            if report_path and report_path.exists():
                report_path.unlink(missing_ok=True)

    def _build_paid_students_report(self, paid_students: list[dict[str, Any]]) -> Path:
        fieldnames = [
            "name",
            "email",
            "phone",
            "course_type",
            "experience",
            "preferred_time",
            "amount",
            "razorpay_order_id",
            "razorpay_payment_id",
            "student_status",
            "payment_status",
            "paid_at",
        ]

        with NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="",
            prefix="paid-students-",
            suffix=".csv",
            delete=False,
        ) as temp_file:
            writer = csv.DictWriter(temp_file, fieldnames=fieldnames)
            writer.writeheader()
            for paid_student in paid_students:
                writer.writerow({field: paid_student.get(field, "") for field in fieldnames})
            return Path(temp_file.name)
