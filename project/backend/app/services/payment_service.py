import hmac
from hashlib import sha256
from uuid import UUID

import razorpay

from app.core.config import Settings


class PaymentService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = razorpay.Client(
            auth=(settings.razorpay_key_id, settings.razorpay_key_secret)
        )

    def amount_for_course(self, course_type: str) -> int:
        try:
            return self.settings.course_prices[course_type]
        except KeyError as exc:
            raise ValueError("Unsupported course type") from exc

    def create_order(self, student_id: UUID, amount: int) -> dict[str, str | int]:
        receipt = f"student-{student_id}"
        return self.client.order.create(
            {
                "amount": amount,
                "currency": "INR",
                "receipt": receipt[:40],
                "payment_capture": 1,
                "notes": {"student_id": str(student_id)},
            }
        )

    def verify_signature(
        self,
        order_id: str,
        payment_id: str,
        signature: str,
    ) -> bool:
        message = f"{order_id}|{payment_id}".encode("utf-8")
        expected = hmac.new(
            self.settings.razorpay_key_secret.encode("utf-8"),
            message,
            sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, signature)
