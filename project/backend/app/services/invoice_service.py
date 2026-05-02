from datetime import UTC, datetime
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.core.config import Settings
from app.models import Payment, Student
from app.utils import get_course_name


class InvoiceService:
    def __init__(self, settings: Settings) -> None:
        self.output_dir = Path(settings.invoice_output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def invoice_id_for_payment(self, payment: Payment) -> str:
        year = datetime.now(UTC).year
        suffix = str(payment.id).split("-")[0].upper()
        return f"INV-{year}-{suffix}"

    def generate_invoice(self, student: Student, payment: Payment) -> tuple[str, Path]:
        invoice_id = self.invoice_id_for_payment(payment)
        path = self.output_dir / f"{invoice_id}.pdf"
        amount_rupees = payment.amount / 100
        payment_date = datetime.now(UTC).strftime("%d %b %Y")
        course_name = get_course_name(student.course_type)

        doc = SimpleDocTemplate(
            str(path),
            pagesize=A4,
            rightMargin=20 * mm,
            leftMargin=20 * mm,
            topMargin=18 * mm,
            bottomMargin=18 * mm,
        )
        styles = getSampleStyleSheet()
        story: list[object] = [
            Paragraph(f"{course_name} Invoice", styles["Title"]),
            Spacer(1, 10),
            Paragraph(f"Invoice ID: {invoice_id}", styles["Normal"]),
            Paragraph(f"Date: {payment_date}", styles["Normal"]),
            Spacer(1, 18),
        ]

        rows = [
            ["Student Name", student.name],
            ["Email", student.email],
            ["Phone", student.phone],
            ["Course", course_name],
            ["Amount Paid", f"INR {amount_rupees:,.2f}"],
            ["Payment ID", payment.razorpay_payment_id or "N/A"],
        ]
        table = Table(rows, colWidths=[45 * mm, 105 * mm])
        table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f3f4f6")),
                    ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#111827")),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d1d5db")),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("PADDING", (0, 0), (-1, -1), 8),
                ]
            )
        )
        story.append(table)
        story.append(Spacer(1, 18))
        story.append(
            Paragraph(
                "Thank you for registering. This invoice was generated after verified payment confirmation.",
                styles["BodyText"],
            )
        )
        doc.build(story)
        return invoice_id, path
