# Vercel Deployment Checklist

Use two Vercel projects from the same repo:

1. Frontend project with root directory `project/frontend`
2. Backend project with root directory `project/backend`

The public site stays on the frontend domain. The frontend rewrites `/api/*` and `/health` to the backend project.

## Backend project

Project settings:

- Framework Preset: `Other`
- Root Directory: `project/backend`
- Do not add a custom `functions` glob in `vercel.json`; Vercel can detect `index.py` automatically for FastAPI

Production environment variables:

```env
ENVIRONMENT=production
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_REF.supabase.co:6543/postgres?sslmode=require
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
SUPABASE_INVOICE_BUCKET=invoices
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
COURSE_PRICES_JSON={"python-bootcamp":199900,"ai-masterclass":29900,"linux-for-beginners":19900,"trial":100}
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=YOUR_BREVO_SMTP_LOGIN
SMTP_PASSWORD=YOUR_BREVO_SMTP_KEY
BREVO_API_KEY=YOUR_BREVO_API_KEY_OPTIONAL
SMTP_FROM_EMAIL=admissions@yourdomain.com
SMTP_FROM_NAME=Python Bootcamp
ADMIN_EMAIL=admin@yourdomain.com
PAID_STUDENTS_REPORT_EMAIL=reports@yourdomain.com
ADMIN_PASSWORD=replace-with-a-strong-password
JWT_SECRET_KEY=replace-with-a-long-random-secret
CRON_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=https://your-frontend-domain.vercel.app
CORS_ORIGINS=https://your-frontend-domain.vercel.app
INVOICE_OUTPUT_DIR=/tmp/invoices
AUTO_CREATE_TABLES=true
EXPOSE_API_DOCS=false
```

Value notes:

- `DATABASE_URL`: use the Supabase transaction pooler connection string on port `6543`
- `SUPABASE_KEY`: use the service role key, never the anon key
- `BREVO_API_KEY`: recommended on Vercel; if you set this, email sends through Brevo HTTP API instead of SMTP
- `CRON_SECRET`: protects the built-in keepalive endpoint used by Vercel Cron
- `FRONTEND_URL` and `CORS_ORIGINS`: set both to your frontend production domain
- `AUTO_CREATE_TABLES`: keep `true` only for the first successful production deploy, then change it to `false`

Deploy checks:

1. Deploy the backend project.
2. Open `https://your-backend-project.vercel.app/health`
3. Confirm it returns `{"status":"ok"}`
4. Confirm `CRON_SECRET` is set so Vercel can authenticate the daily keepalive request

After first good deploy:

```env
AUTO_CREATE_TABLES=false
```

Redeploy the backend after that change.

## Frontend project

Project settings:

- Framework Preset: `Next.js`
- Root Directory: `project/frontend`

Production environment variables:

```env
BACKEND_ORIGIN=https://your-backend-project.vercel.app
NEXT_PUBLIC_API_URL=
```

Value notes:

- `BACKEND_ORIGIN`: backend Vercel deployment URL without a trailing slash
- `NEXT_PUBLIC_API_URL`: leave blank so the browser uses relative `/api/*` calls on the frontend domain

Deploy checks:

1. Deploy the frontend project.
2. Open the site.
3. Submit a test registration.
4. In DevTools Network, confirm requests go to your frontend domain under `/api/*`
5. Confirm those requests succeed through the rewrite

## Recommended order

1. Deploy backend first
2. Test backend `/health`
3. Set frontend `BACKEND_ORIGIN`
4. Deploy frontend
5. Run one test payment in Razorpay test mode
6. Confirm invoice upload, email delivery, and database writes

## Where each value comes from

- `DATABASE_URL`: Supabase dashboard -> Connect -> Transaction pooler
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Supabase service role key
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`: Razorpay dashboard
- `SMTP_*` and `BREVO_API_KEY`: Brevo dashboard
- `FRONTEND_URL`: your frontend Vercel production domain
- `BACKEND_ORIGIN`: your backend Vercel production domain

## Daily Supabase keepalive

The backend root includes `vercel.json` with a daily cron for:

```text
/api/internal/db-keepalive
```

That endpoint runs a lightweight `SELECT 1` query against PostgreSQL. On the Supabase Free Plan, that daily activity stays well inside the 7-day inactivity window.

## Preview deployments

If you use Vercel preview deployments, you can usually keep the same backend secrets. The one value you may want to override per environment is:

```env
FRONTEND_URL=https://your-preview-or-production-frontend-domain
```

If you do not need preview testing for payment flow, keep production-only env vars first and get production stable before adding preview-specific overrides.
