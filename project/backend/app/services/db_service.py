from decimal import Decimal, ROUND_HALF_UP
from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import desc, select, text
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import AdminUser, Invoice, PaidStudent, Payment, Student
from app.schemas.student import StudentCreate


class DatabaseService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def ping(self) -> None:
        self.db.execute(text("SELECT 1"))

    def create_student(self, data: StudentCreate) -> Student:
        student = Student(**data.model_dump(), status="pending")
        self.db.add(student)
        self.db.commit()
        self.db.refresh(student)
        return student

    def get_student(self, student_id: UUID) -> Student | None:
        return self.db.get(Student, student_id)

    def create_payment(self, student_id: UUID, order_id: str, amount: int) -> Payment:
        payment = Payment(
            student_id=student_id,
            razorpay_order_id=order_id,
            amount=amount,
            status="created",
        )
        self.db.add(payment)
        self.db.commit()
        self.db.refresh(payment)
        return payment

    def get_payment_by_order_id(self, order_id: str) -> Payment | None:
        stmt = select(Payment).where(Payment.razorpay_order_id == order_id)
        return self.db.execute(stmt).scalar_one_or_none()

    def mark_payment_success(self, payment: Payment, payment_id: str) -> Payment:
        payment.razorpay_payment_id = payment_id
        payment.status = "success"
        payment.student.status = "confirmed"
        self.db.add(payment)
        self.db.add(payment.student)
        self.db.commit()
        self.db.refresh(payment)
        return payment

    def upsert_paid_student(self, payment: Payment, *, commit: bool = True) -> PaidStudent:
        stmt = select(PaidStudent).where(PaidStudent.student_id == payment.student_id)
        paid_student = self.db.execute(stmt).scalar_one_or_none()
        if not paid_student:
            paid_student = PaidStudent(
                student_id=payment.student_id,
                payment_id=payment.id,
                paid_at=datetime.now(UTC),
            )

        student = payment.student
        paid_student.payment_id = payment.id
        paid_student.name = student.name
        paid_student.email = student.email
        paid_student.phone = student.phone
        paid_student.course_type = student.course_type
        paid_student.experience = student.experience
        paid_student.preferred_time = student.preferred_time
        paid_student.amount = payment.amount
        paid_student.razorpay_order_id = payment.razorpay_order_id
        paid_student.razorpay_payment_id = payment.razorpay_payment_id or ""
        paid_student.student_status = student.status
        paid_student.payment_status = payment.status
        if payment.status == "success":
            paid_student.paid_at = paid_student.paid_at or datetime.now(UTC)

        self.db.add(paid_student)
        if commit:
            self.db.commit()
            self.db.refresh(paid_student)
        return paid_student

    def save_invoice(self, invoice_id: str, student_id: UUID, invoice_url: str) -> Invoice:
        invoice = Invoice(id=invoice_id, student_id=student_id, invoice_url=invoice_url)
        self.db.add(invoice)
        self.db.commit()
        self.db.refresh(invoice)
        return invoice

    def get_invoice(self, invoice_id: str) -> Invoice | None:
        return self.db.get(Invoice, invoice_id)

    def list_students(self, limit: int = 100) -> list[Student]:
        stmt = select(Student).order_by(desc(Student.created_at)).limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def list_paid_students(self, limit: int | None = 500) -> list[PaidStudent]:
        stmt = select(PaidStudent).order_by(desc(PaidStudent.paid_at))
        if limit is not None:
            stmt = stmt.limit(limit)
        return list(self.db.execute(stmt).scalars().all())

    def list_paid_students_report_rows(self, limit: int | None = 500) -> list[dict[str, str]]:
        rows: list[dict[str, str]] = []
        for paid_student in self.list_paid_students(limit=limit):
            paid_at = paid_student.paid_at.astimezone(UTC).isoformat() if paid_student.paid_at else ""
            rows.append(
                {
                    "name": paid_student.name,
                    "email": paid_student.email,
                    "phone": paid_student.phone,
                    "course_type": paid_student.course_type,
                    "experience": paid_student.experience,
                    "preferred_time": paid_student.preferred_time,
                    "amount": self._format_amount_inr(paid_student.amount),
                    "razorpay_order_id": paid_student.razorpay_order_id,
                    "razorpay_payment_id": paid_student.razorpay_payment_id,
                    "student_status": paid_student.student_status,
                    "payment_status": paid_student.payment_status,
                    "paid_at": paid_at,
                }
            )
        return rows

    def _format_amount_inr(self, amount_paise: int) -> str:
        rupees = (Decimal(amount_paise) / Decimal("100")).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )
        return f"INR {rupees:,.2f}"

    def sync_paid_students_from_successful_payments(self) -> int:
        stmt = (
            select(Payment)
            .join(Payment.student)
            .where(Payment.status == "success")
            .order_by(desc(Payment.created_at))
        )
        payments = list(self.db.execute(stmt).scalars().all())
        synced = 0
        for payment in payments:
            self.upsert_paid_student(payment, commit=False)
            synced += 1

        if synced:
            self.db.commit()
        return synced

    def get_admin_by_email(self, email: str) -> AdminUser | None:
        stmt = select(AdminUser).where(AdminUser.email == email.lower())
        return self.db.execute(stmt).scalar_one_or_none()

    def ensure_admin(self, email: str, password: str) -> None:
        existing = self.get_admin_by_email(email)
        if existing:
            return
        admin = AdminUser(email=email.lower(), hashed_password=hash_password(password))
        self.db.add(admin)
        self.db.commit()
