from uuid import UUID

from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import AdminUser, Invoice, Payment, Student
from app.schemas.student import StudentCreate


class DatabaseService:
    def __init__(self, db: Session) -> None:
        self.db = db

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
