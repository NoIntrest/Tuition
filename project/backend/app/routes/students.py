import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.models import AdminUser
from app.routes.dependencies import get_current_admin
from app.schemas.student import StudentCreate, StudentResponse
from app.services.db_service import DatabaseService
from app.services.email_service import EmailService
from app.services.whatsapp_service import WhatsAppService

router = APIRouter(tags=["students"])
logger = logging.getLogger(__name__)


@router.post("/register", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def register_student(
    payload: StudentCreate,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> StudentResponse:
    if payload.course_type not in settings.course_prices:
        raise HTTPException(status_code=400, detail="Unsupported course type")

    student = DatabaseService(db).create_student(payload)

    try:
        EmailService(settings).send_email(
            to_email=student.email,
            subject="Python Bootcamp registration received",
            body=(
                f"Hi {student.name},\n\n"
                "Your Python Bootcamp registration has been received. "
                "Please complete payment to confirm your seat.\n\n"
                "Thank you."
            ),
        )
    except Exception:
        logger.exception("Registration email failed for student_id=%s", student.id)

    try:
        WhatsAppService(settings).send_message(
            student.phone,
            f"Hi {student.name}, your registration has been received. Complete payment to confirm your seat.",
        )
    except Exception:
        logger.exception("Registration WhatsApp failed for student_id=%s", student.id)

    return StudentResponse.model_validate(student)


@router.get("", response_model=list[StudentResponse])
def list_students(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> list[StudentResponse]:
    students = DatabaseService(db).list_students()
    return [StudentResponse.model_validate(student) for student in students]
