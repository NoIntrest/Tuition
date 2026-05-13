from uuid import UUID

from pydantic import BaseModel, Field


class CreateOrderRequest(BaseModel):
    student_id: UUID


class CreateOrderResponse(BaseModel):
    order_id: str
    amount: int
    currency: str = "INR"
    key_id: str


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str = Field(min_length=5, max_length=120)
    razorpay_payment_id: str = Field(min_length=5, max_length=120)
    razorpay_signature: str = Field(min_length=10, max_length=256)


class VerifyPaymentResponse(BaseModel):
    payment_status: str
    student_status: str
    invoice_url: str | None = None
