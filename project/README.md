# Python Bootcamp Registration Platform

Production-ready full-stack registration platform using FastAPI, Supabase PostgreSQL and Storage, SQLAlchemy, Next.js, Razorpay, Brevo SMTP, and ReportLab invoices.

## Features

- Student registration with Pydantic validation
- Razorpay order creation and mandatory backend signature verification
- Payment and student status updates only after verified payment
- ReportLab PDF invoice generation
- Local invoice storage plus Supabase Storage upload
- Email automation for registration and payment success, including invoice delivery
- JWT admin login with bcrypt password hashing
- Dockerized backend and frontend

## Project Structure

```text
project/
  backend/
    app/
      main.py
      core/
      models/
      schemas/
      routes/
      services/
      utils/
    requirements.txt
    Dockerfile
  frontend/
    app/
    components/
    lib/
    Dockerfile
  docker-compose.yml
  README.md
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and set:

```env
SUPABASE_URL=
SUPABASE_KEY=
DATABASE_URL=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
SMTP_LOGIN=
SMTP_PASSWORD=
BREVO_API_KEY=
```

Also set the production values for `JWT_SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SMTP_FROM_EMAIL`, `CORS_ORIGINS`, and `FRONTEND_URL`.

Copy `frontend/.env.example` to `frontend/.env.local` and set:

```env
BACKEND_ORIGIN=http://localhost:8000
NEXT_PUBLIC_API_URL=
```

Leave `NEXT_PUBLIC_API_URL` empty when you want the frontend to call relative `/api/*` routes through a Vercel rewrite.

## Supabase Setup

1. Create a free Supabase project.
2. Copy the PostgreSQL connection string into `DATABASE_URL`. Include `sslmode=require`.
3. If you deploy the backend to Vercel, use the Supabase transaction pooler connection string on port `6543` for `DATABASE_URL`.
4. Copy the project URL into `SUPABASE_URL`.
5. Use the service role key for `SUPABASE_KEY` because the backend uploads invoices.
6. Create a private Storage bucket named `invoices`.
7. Tables are auto-created on startup when `AUTO_CREATE_TABLES=true`. For stricter production workflows, set it to `false` after first deploy and manage schema changes with migrations.

The application creates these tables: `students`, `payments`, `invoices`, `paid_students`, and `admin_users`.

## Razorpay Setup

1. Create a Razorpay account and use test mode for development.
2. Copy `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. The backend creates orders in paise using `COURSE_PRICES_JSON`.
4. The frontend opens Razorpay Checkout with the backend order ID.
5. Payment success is never trusted from the frontend. `/api/verify-payment` verifies `razorpay_order_id|razorpay_payment_id` with HMAC-SHA256 before confirming the student.

## Brevo SMTP Setup

1. Create a Brevo account.
2. Enable SMTP and copy the SMTP login and key.
3. Use:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=your_login
SMTP_PASSWORD=your_smtp_key
BREVO_API_KEY=your_brevo_api_key_optional
```

For production, `BREVO_API_KEY` is the most reliable option on platforms that may block or throttle SMTP. If `BREVO_API_KEY` is set, the backend sends email through Brevo's HTTPS API instead of SMTP.

## Run Locally

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Docker:

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

## API Endpoints

- `POST /api/students/register`
- `POST /api/create-order`
- `POST /api/verify-payment`
- `POST /api/admin/login`
- `GET /api/students` with Bearer token
- `GET /health`

By default, `/docs`, `/redoc`, and the OpenAPI schema are disabled in production. Set `EXPOSE_API_DOCS=true` only when you intentionally want them visible.

## Deployment

### Recommended Vercel setup

Use two Vercel projects from the same repo:

1. `frontend/` as your existing Next.js project.
2. `backend/` as a second Vercel project for FastAPI.

Then keep the user-facing site on the frontend domain and proxy `/api/*` to the backend project.

This keeps everything on Vercel without needing Railway, and the browser still talks to a single public origin.

### Backend on Vercel

1. Import `backend/` as a new Vercel project root.
2. The repo now includes `backend/index.py`, so Vercel can detect the FastAPI `app` entrypoint directly.
3. Do not add a custom `functions` pattern in `vercel.json`; the FastAPI deployment works with zero-config detection for `index.py`.
4. Add all backend environment variables from `backend/.env.example`.
5. For Vercel, set:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_REF.supabase.co:6543/postgres?sslmode=require
FRONTEND_URL=https://your-frontend-domain.vercel.app
CORS_ORIGINS=https://your-frontend-domain.vercel.app
INVOICE_OUTPUT_DIR=/tmp/invoices
AUTO_CREATE_TABLES=true
CRON_SECRET=replace-with-a-long-random-secret
```

6. After the first successful production deploy, change `AUTO_CREATE_TABLES=false` to avoid doing schema/bootstrap work on cold starts.
7. Set `CRON_SECRET` to a long random value so the included Vercel cron can securely call the keepalive endpoint.
8. Redeploy and verify:

```text
https://your-backend-project.vercel.app/health
```

The backend includes `backend/vercel.json`, which schedules a daily `GET /api/internal/db-keepalive`. That endpoint runs a lightweight `SELECT 1` query so the Supabase Free Plan stays active within its 7-day inactivity window.

### Frontend on Vercel

1. Import `frontend/` as the Vercel project root.
2. Set:

```env
BACKEND_ORIGIN=https://your-backend-project.vercel.app
NEXT_PUBLIC_API_URL=
```

3. Deploy.
4. The frontend now rewrites `/api/:path*` and `/health` to `BACKEND_ORIGIN`, so your browser stays on the frontend domain while the FastAPI app runs in the backend project.

### If you want one Vercel project

Vercel's current multi-service setup for combining a frontend and a separate Python backend inside one project uses Services, which is not the safest assumption for a regular migration path. The stable path today is two Vercel projects plus a rewrite.

## Production Notes

- Rotate `JWT_SECRET_KEY` and never use the example admin password.
- Keep `SUPABASE_KEY` server-side only.
- Keep the `invoices` bucket private. Students receive invoices by email attachment instead of a public link.
- On Vercel, the filesystem is read-only except for `/tmp`, so invoices should be generated under `/tmp/invoices`.
- On Vercel, prefer the Supabase transaction pooler connection string and avoid large app-side SQLAlchemy pools.
- Vercel cron jobs only run on production deployments. If you host the backend elsewhere, point any daily scheduler at `GET /api/internal/db-keepalive` with `Authorization: Bearer $CRON_SECRET`.
- Use Razorpay webhooks for additional reconciliation if you later need asynchronous payment status recovery.
- Email failures are logged without reversing a verified payment.
- Locally, invoices are generated under `backend/generated/invoices`; on Vercel they are generated under `/tmp/invoices` and then uploaded to Supabase Storage.
