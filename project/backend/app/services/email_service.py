import smtplib
from email.message import EmailMessage
from pathlib import Path

from app.core.config import Settings


class EmailService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def send_email(
        self,
        to_email: str,
        subject: str,
        body: str,
        attachment_path: Path | None = None,
    ) -> None:
        message = EmailMessage()
        message["From"] = f"{self.settings.smtp_from_name} <{self.settings.smtp_from_email}>"
        message["To"] = to_email
        message["Subject"] = subject
        message.set_content(body)

        if attachment_path:
            data = attachment_path.read_bytes()
            message.add_attachment(
                data,
                maintype="application",
                subtype="pdf",
                filename=attachment_path.name,
            )

        with smtplib.SMTP(self.settings.smtp_host, self.settings.smtp_port, timeout=20) as smtp:
            smtp.starttls()
            smtp.login(self.settings.smtp_login, self.settings.smtp_password)
            smtp.send_message(message)
