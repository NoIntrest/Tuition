from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr


class PaidStudentResponse(BaseModel):
    id: UUID
    student_id: UUID
    payment_id: UUID
    name: str
    email: EmailStr
    phone: str
    course_type: str
    experience: str
    preferred_time: str
    amount: int
    razorpay_order_id: str
    razorpay_payment_id: str
    student_status: str
    payment_status: str
    paid_at: datetime
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaidStudentsReportResponse(BaseModel):
    recipient_email: EmailStr
    records_sent: int
    status: str = "queued"
