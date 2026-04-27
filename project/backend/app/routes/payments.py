import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.schemas.payment import (
    CreateOrderRequest,
    CreateOrderResponse,
    VerifyPaymentRequest,
    VerifyPaymentResponse,
)
from app.services.db_service import DatabaseService
from app.services.email_service import EmailService
from app.services.invoice_service import InvoiceService
from app.services.payment_service import PaymentService
from app.services.supabase_service import SupabaseStorageService
from app.services.whatsapp_service import WhatsAppService

router = APIRouter(tags=["payments"])
logger = logging.getLogger(__name__)


@router.post("/create-order", response_model=CreateOrderResponse)
def create_order(
    payload: CreateOrderRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> CreateOrderResponse:
    db_service = DatabaseService(db)
    student = db_service.get_student(payload.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    if student.status == "confirmed":
        raise HTTPException(status_code=400, detail="Student already confirmed")

    payment_service = PaymentService(settings)
    try:
        amount = payment_service.amount_for_course(student.course_type)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        order = payment_service.create_order(student.id, amount)
    except Exception as exc:
        logger.exception("Razorpay order creation failed for student_id=%s", student.id)
        raise HTTPException(status_code=502, detail="Could not create payment order") from exc

    order_id = str(order["id"])
    db_service.create_payment(student.id, order_id, amount)
    return CreateOrderResponse(
        order_id=order_id,
        amount=amount,
        currency=str(order.get("currency", "INR")),
        key_id=settings.razorpay_key_id,
    )


@router.post("/verify-payment", response_model=VerifyPaymentResponse)
def verify_payment(
    payload: VerifyPaymentRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> VerifyPaymentResponse:
    payment_service = PaymentService(settings)
    if not payment_service.verify_signature(
        payload.razorpay_order_id,
        payload.razorpay_payment_id,
        payload.razorpay_signature,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment signature",
        )

    db_service = DatabaseService(db)
    payment = db_service.get_payment_by_order_id(payload.razorpay_order_id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment order not found")

    invoice_service = InvoiceService(settings)
    invoice_id = invoice_service.invoice_id_for_payment(payment)
    existing_invoice = db_service.get_invoice(invoice_id)
    if existing_invoice:
        return VerifyPaymentResponse(
            payment_status=payment.status,
            student_status=payment.student.status,
            invoice_url=existing_invoice.invoice_url,
        )

    if payment.status != "success":
        payment = db_service.mark_payment_success(payment, payload.razorpay_payment_id)

    student = payment.student
    _, invoice_path = invoice_service.generate_invoice(student, payment)

    try:
        invoice_url = SupabaseStorageService(settings).upload_invoice(
            invoice_path,
            invoice_path.name,
        )
        db_service.save_invoice(invoice_id, student.id, invoice_url)
    except Exception as exc:
        logger.exception("Invoice upload failed for payment_id=%s", payment.id)
        raise HTTPException(status_code=502, detail="Invoice upload failed") from exc

    try:
        EmailService(settings).send_email(
            to_email=student.email,
            subject="Python Bootcamp payment confirmed",
            body=(
                f"Hi {student.name},\n\n"
                "Your Python Bootcamp payment is confirmed. Your invoice is attached.\n\n"
                f"Invoice URL: {invoice_url}\n"
            ),
            attachment_path=invoice_path,
        )
    except Exception:
        logger.exception("Payment success email failed for student_id=%s", student.id)

    try:
        WhatsAppService(settings).send_message(
            student.phone,
            f"Hi {student.name}, your payment is confirmed. Invoice: {invoice_url}",
        )
    except Exception:
        logger.exception("Payment success WhatsApp failed for student_id=%s", student.id)

    return VerifyPaymentResponse(
        payment_status=payment.status,
        student_status=student.status,
        invoice_url=invoice_url,
    )
