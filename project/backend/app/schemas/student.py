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
        cleaned = value.strip().replace(" ", "")
        allowed = set("+0123456789-()")
        if any(char not in allowed for char in cleaned):
            raise ValueError("Phone number may contain only digits, +, -, and parentheses")
        return cleaned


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
