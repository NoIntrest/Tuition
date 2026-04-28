import re
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator


class StudentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=8, max_length=30)
    course_type: str = Field(min_length=2, max_length=80)
    experience: str = Field(min_length=2, max_length=80)
    preferred_time: str = Field(min_length=2, max_length=80)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        normalized = re.sub(r"[\s\-()]", "", value.strip())
        if not normalized.startswith("+") or not normalized[1:].isdigit():
            raise ValueError("Phone number must be in international format, for example +919876543210")
        if not 8 <= len(normalized[1:]) <= 15:
            raise ValueError("Phone number must contain 8 to 15 digits including country code")
        return normalized


class StudentResponse(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    phone: str
    course_type: str
    experience: str
    preferred_time: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
