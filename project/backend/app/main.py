import logging
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.routes import admin, internal, payments, students
from app.services.db_service import DatabaseService
from app.utils.logging import configure_logging

configure_logging()
settings = get_settings()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    if settings.auto_create_tables:
        Base.metadata.create_all(bind=engine)
        with SessionLocal() as db:
            db_service = DatabaseService(db)
            db_service.ensure_admin(settings.admin_email, settings.admin_password)
            synced_paid_students = db_service.sync_paid_students_from_successful_payments()
        logger.info(
            "Database tables checked, admin bootstrap completed, synced_paid_students=%s",
            synced_paid_students,
        )
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    docs_url="/docs" if settings.expose_api_docs else None,
    redoc_url="/redoc" if settings.expose_api_docs else None,
    openapi_url=f"{settings.api_prefix}/openapi.json" if settings.expose_api_docs else None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(students.router, prefix=f"{settings.api_prefix}/students")
app.include_router(payments.router, prefix=settings.api_prefix)
app.include_router(admin.router, prefix=settings.api_prefix)
app.include_router(internal.router, prefix=settings.api_prefix)
