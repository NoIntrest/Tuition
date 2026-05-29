import logging

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.models import AdminUser
from app.routes.dependencies import get_current_admin
from app.schemas.student import StudentCreate, StudentResponse
from app.services.db_service import DatabaseService
from app.services.notification_service import NotificationService
from app.utils import get_course_name

router = APIRouter(tags=["students"])
logger = logging.getLogger(__name__)


@router.post("/register", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def register_student(
    payload: StudentCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> StudentResponse:
    if payload.course_type not in settings.course_prices:
        raise HTTPException(status_code=400, detail="Unsupported course type")

    try:
        student = DatabaseService(db).create_student(payload)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Student registration database write failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail="Student registration failed due to a database write error. Check backend logs and table setup.",
        ) from exc

    background_tasks.add_task(
        NotificationService(settings).send_registration_notifications,
        student_id=str(student.id),
        name=student.name,
        email=student.email,
        course_name=get_course_name(student.course_type),
    )

    return StudentResponse.model_validate(student)


@router.get("", response_model=list[StudentResponse])
def list_students(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> list[StudentResponse]:
    students = DatabaseService(db).list_students()
    return [StudentResponse.model_validate(student) for student in students]
