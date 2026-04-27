# Python Bootcamp Registration Platform

Production-ready full-stack registration platform using FastAPI, Supabase PostgreSQL and Storage, SQLAlchemy, Next.js, Razorpay, Brevo SMTP, Twilio WhatsApp Sandbox, and ReportLab invoices.

## Features

- Student registration with Pydantic validation
- Razorpay order creation and mandatory backend signature verification
- Payment and student status updates only after verified payment
- ReportLab PDF invoice generation
- Local invoice storage plus Supabase Storage upload
- Email automation for registration and payment success
- WhatsApp notifications through Twilio Sandbox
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
TWILIO_SID=
TWILIO_AUTH_TOKEN=
TWILIO_API_KEY=
TWILIO_API_SECRET=
```

Also set the production values for `JWT_SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SMTP_FROM_EMAIL`, `CORS_ORIGINS`, and `FRONTEND_URL`.

Copy `frontend/.env.example` to `frontend/.env.local` and set:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Supabase Setup

1. Create a free Supabase project.
2. Copy the PostgreSQL connection string into `DATABASE_URL`. Include `sslmode=require`.
3. Copy the project URL into `SUPABASE_URL`.
4. Use the service role key for `SUPABASE_KEY` because the backend uploads invoices.
5. Create a public Storage bucket named `invoices`.
6. Tables are auto-created on startup when `AUTO_CREATE_TABLES=true`. For stricter production workflows, set it to `false` after first deploy and manage schema changes with migrations.

The application creates these tables: `students`, `payments`, `invoices`, and `admin_users`.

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

## Twilio WhatsApp Sandbox Setup

1. Create a Twilio account.
2. Open Messaging > Try it out > Send a WhatsApp message.
3. Join the sandbox from your phone.
4. Set either `TWILIO_SID` plus `TWILIO_AUTH_TOKEN`, or `TWILIO_SID` plus `TWILIO_API_KEY` and `TWILIO_API_SECRET`. Keep `TWILIO_WHATSAPP_FROM=whatsapp:+14155238886` unless Twilio gives you a different sandbox number.
5. Student phone numbers must include country code, for example `+919876543210`.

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

## Deployment

### Frontend on Vercel

1. Import `frontend/` as the Vercel project root.
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
3. Deploy.

### Backend on Railway or Fly.io

1. Use `backend/` as the service root.
2. Set all backend environment variables.
3. Use the Dockerfile or run:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

4. Set `CORS_ORIGINS` to your Vercel domain.
5. Ensure Supabase Storage bucket `invoices` exists and is public.

## Production Notes

- Rotate `JWT_SECRET_KEY` and never use the example admin password.
- Keep `SUPABASE_KEY` server-side only.
- Use Razorpay webhooks for additional reconciliation if you later need asynchronous payment status recovery.
- Email and WhatsApp failures are logged without reversing a verified payment.
- Invoices are generated locally under `backend/generated/invoices` and uploaded to Supabase Storage.
