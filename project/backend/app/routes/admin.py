from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.models import AdminUser
from app.core.security import create_access_token, verify_password
from app.schemas.admin import AdminLogin, TokenResponse
from app.schemas.paid_student import PaidStudentResponse, PaidStudentsReportResponse
from app.routes.dependencies import get_current_admin
from app.services.notification_service import NotificationService
from app.services.db_service import DatabaseService

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/login", response_model=TokenResponse)
def login(payload: AdminLogin, db: Session = Depends(get_db)) -> TokenResponse:
    admin = DatabaseService(db).get_admin_by_email(payload.email)
    if not admin or not verify_password(payload.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not admin.is_active:
        raise HTTPException(status_code=403, detail="Admin user is disabled")
    return TokenResponse(access_token=create_access_token(admin.email))


@router.get("/paid-students", response_model=list[PaidStudentResponse])
def list_paid_students(
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
    limit: int = Query(default=500, ge=1, le=5000),
) -> list[PaidStudentResponse]:
    paid_students = DatabaseService(db).list_paid_students(limit=limit)
    return [PaidStudentResponse.model_validate(paid_student) for paid_student in paid_students]


@router.post("/paid-students/email-report", response_model=PaidStudentsReportResponse)
def email_paid_students_report(
    background_tasks: BackgroundTasks,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> PaidStudentsReportResponse:
    db_service = DatabaseService(db)
    paid_students = db_service.list_paid_students_report_rows(limit=None)
    background_tasks.add_task(
        NotificationService(settings).send_paid_students_report,
        recipient_email=settings.paid_students_report_recipient,
        paid_students=paid_students,
    )
    return PaidStudentsReportResponse(
        recipient_email=settings.paid_students_report_recipient,
        records_sent=len(paid_students),
    )
