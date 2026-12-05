import hmac
import logging
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.services.db_service import DatabaseService

router = APIRouter(prefix="/internal", tags=["internal"])
logger = logging.getLogger(__name__)


def verify_cron_request(
    settings: Settings = Depends(get_settings),
    authorization: str | None = Header(default=None),
) -> None:
    if not settings.cron_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cron keepalive is not configured",
        )
    expected = f"Bearer {settings.cron_secret}"
    if not authorization or not hmac.compare_digest(authorization, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized",
        )


@router.get("/db-keepalive")
def db_keepalive(
    _: None = Depends(verify_cron_request),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    try:
        DatabaseService(db).ping()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Database keepalive query failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database keepalive failed",
        ) from exc

    return {
        "status": "ok",
        "checked_at": datetime.now(UTC).isoformat(),
    }
