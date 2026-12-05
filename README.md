# Python Bootcamp Registration Platform

Full-stack course registration, Razorpay payment verification, PDF invoice generation, and transactional email platform built with **Next.js**, **FastAPI**, **SQLAlchemy**, **Supabase** (PostgreSQL + Storage), **Razorpay**, **Brevo**, and **ReportLab**.

## Repository Structure

```text
.
├── project/
│   ├── backend/          # FastAPI API, Razorpay verification, ReportLab PDFs, Brevo emails
│   ├── frontend/         # Next.js 16 + Tailwind CSS landing page & registration checkout
│   ├── docs/             # Deployment, Brevo SMTP, and Supabase RLS guides
│   ├── docker-compose.yml
│   └── README.md         # Detailed setup and Vercel deployment guide
└── README.md
```

## Features

- **Course Catalog & Registration:** Supports `python-bootcamp`, `ai-masterclass`, `linux-for-beginners`, and `trial` with Pydantic validation (including international phone format checks).
- **Verified Razorpay Checkout:** Server-side order creation (`POST /api/create-order`) and mandatory HMAC-SHA256 signature verification (`POST /api/verify-payment`) before confirming enrollment.
- **PDF Invoices & Private Storage:** Generates PDF invoices via ReportLab and uploads them to a private Supabase Storage bucket (`invoices`).
- **Automated Emails & Reports:** Sends registration follow-ups, payment confirmation emails with PDF invoice attachments, and CSV paid-student reports via Brevo HTTPS API or SMTP.
- **Admin & Keepalive Endpoints:** JWT-authenticated admin endpoints (`POST /api/admin/login`, `GET /api/students`, `GET /api/admin/paid-students`, `POST /api/admin/paid-students/email-report`) and a `CRON_SECRET`-protected database keepalive (`GET /api/internal/db-keepalive`).

## Quick Start

For full environment variable details and production instructions, see [project/README.md](project/README.md).

### 1. Backend (`project/backend`)

```bash
cd project/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in Supabase, Razorpay, Brevo, and JWT secrets
uvicorn app.main:app --reload
```

### 2. Frontend (`project/frontend`)

```bash
cd project/frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### 3. Docker Compose (`project/`)

```bash
cd project
cp backend/.env.example backend/.env
docker compose up --build
```

## Frontend Checks

```bash
cd project/frontend
npm run lint
npx tsc --noEmit
npm run build
```

## Documentation

- [Detailed Setup & API Guide](project/README.md)
- [Vercel Deployment Checklist](project/docs/vercel-deployment-checklist.md)
- [Brevo SMTP Setup Guide](project/docs/brevo-smtp-setup.md)
- [Supabase RLS Lockdown SQL](project/docs/supabase-rls-lockdown.sql)
