import base64
import json
import mimetypes
import smtplib
from email.message import EmailMessage
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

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
        if self.settings.brevo_api_key:
            self._send_via_brevo_api(
                to_email=to_email,
                subject=subject,
                body=body,
                attachment_path=attachment_path,
            )
            return

        self._send_via_smtp(
            to_email=to_email,
            subject=subject,
            body=body,
            attachment_path=attachment_path,
        )

    def _send_via_smtp(
        self,
        *,
        to_email: str,
        subject: str,
        body: str,
        attachment_path: Path | None,
    ) -> None:
        if not self.settings.smtp_login or not self.settings.smtp_password:
            raise RuntimeError(
                "SMTP_LOGIN and SMTP_PASSWORD must be set when BREVO_API_KEY is not configured"
            )

        message = EmailMessage()
        message["From"] = f"{self.settings.smtp_from_name} <{self.settings.smtp_from_email}>"
        message["To"] = to_email
        message["Subject"] = subject
        message.set_content(body)

        if attachment_path:
            data = attachment_path.read_bytes()
            mime_type, _ = mimetypes.guess_type(attachment_path.name)
            maintype, subtype = ("application", "octet-stream")
            if mime_type and "/" in mime_type:
                maintype, subtype = mime_type.split("/", maxsplit=1)
            message.add_attachment(
                data,
                maintype=maintype,
                subtype=subtype,
                filename=attachment_path.name,
            )

        with smtplib.SMTP(
            self.settings.smtp_host,
            self.settings.smtp_port,
            timeout=self.settings.smtp_timeout_seconds,
        ) as smtp:
            smtp.starttls()
            smtp.login(self.settings.smtp_login, self.settings.smtp_password)
            smtp.send_message(message)

    def _send_via_brevo_api(
        self,
        *,
        to_email: str,
        subject: str,
        body: str,
        attachment_path: Path | None,
    ) -> None:
        payload: dict[str, object] = {
            "sender": {
                "name": self.settings.smtp_from_name,
                "email": self.settings.smtp_from_email,
            },
            "to": [{"email": to_email}],
            "subject": subject,
            "textContent": body,
        }

        if attachment_path:
            payload["attachment"] = [
                {
                    "name": attachment_path.name,
                    "content": base64.b64encode(attachment_path.read_bytes()).decode("ascii"),
                }
            ]

        request = Request(
            url=f"{self.settings.brevo_api_base_url.rstrip('/')}/smtp/email",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "accept": "application/json",
                "content-type": "application/json",
                "api-key": self.settings.brevo_api_key,
            },
            method="POST",
        )

        try:
            with urlopen(request, timeout=self.settings.smtp_timeout_seconds) as response:
                if response.status >= 400:
                    raise RuntimeError(f"Brevo API returned status {response.status}")
        except HTTPError as exc:
            detail = exc.read().decode("utf-8", errors="replace")
            raise RuntimeError(
                f"Brevo API request failed with status {exc.code}: {detail}"
            ) from exc
        except URLError as exc:
            raise RuntimeError(f"Brevo API connection failed: {exc.reason}") from exc
