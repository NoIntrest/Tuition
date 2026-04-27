# Brevo SMTP Setup Guide

This guide explains how to configure Brevo SMTP for this tuition registration app.
The backend already supports Brevo through `smtplib` in `backend/app/services/email_service.py`
and reads SMTP settings from `backend/app/core/config.py`.

Official Brevo docs checked on 2026-04-24:

- SMTP relay integration: https://developers.brevo.com/docs/smtp-integration
- Send transactional emails using Brevo SMTP: https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP
- Create and manage SMTP keys: https://help.brevo.com/hc/en-us/articles/7959631848850-Create-and-manage-your-SMTP-keys
- Brevo SMTP ports: https://help.brevo.com/hc/en-us/articles/10905415650322-Which-SMTP-port-should-I-use-Port-587-465-or-2525
- Troubleshooting SMTP: https://help.brevo.com/hc/en-us/articles/115000188150-Troubleshooting-Issues-with-the-SMTP

## 1. What This App Needs

The app sends transactional emails in two places:

- After student registration.
- After payment verification, with the generated PDF invoice attached.

The backend expects these environment variables:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=YOUR_BREVO_SMTP_LOGIN
SMTP_PASSWORD=YOUR_BREVO_SMTP_KEY
BREVO_API_KEY=YOUR_BREVO_API_KEY_OPTIONAL
SMTP_FROM_EMAIL=harshakkumarbm@gmail.com
SMTP_FROM_NAME=Python Bootcamp
```

Use an SMTP key for `SMTP_PASSWORD`. Do not use your Brevo account password and do
not use a Brevo API key for SMTP login.

If `BREVO_API_KEY` is set, the backend can send through Brevo's HTTPS API instead
of SMTP. This is often more reliable on hosted platforms where SMTP ports may be
slow, blocked, or rate-limited.

## 2. Create Or Prepare Your Brevo Account

1. Sign in to Brevo.
2. Make sure transactional email sending is available on the account.
3. Add the sender email address you want this app to send from.
4. For production, authenticate your sending domain in Brevo before sending real
   student emails.

Recommended production sender:

```text
admissions@yourdomain.com
```

Avoid sending production emails from free mailbox domains such as Gmail, Yahoo, or
Outlook as the `From` address. A domain you control is better for deliverability
and reputation.

## 3. Get Your Brevo SMTP Credentials

In Brevo:

1. Open the account menu.
2. Go to `Settings`.
3. Open `SMTP & API`.
4. Select the `SMTP` tab.
5. Copy the `SMTP login`.
6. Generate a new SMTP key.
7. Copy and store the full SMTP key immediately.

Brevo only shows the full generated SMTP key once. Store it in a password manager
or deployment secret store before closing the dialog.

Use a clear key name, for example:

```text
tuition-platform-production
tuition-platform-local-dev
```

## 4. Recommended SMTP Settings

For this app, use port `587`:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=your-brevo-smtp-login
SMTP_PASSWORD=your-brevo-smtp-key
BREVO_API_KEY=your-brevo-api-key-optional
SMTP_FROM_EMAIL=admissions@yourdomain.com
SMTP_FROM_NAME=Python Bootcamp
```

Why port `587`:

- Brevo recommends port `587` as the default SMTP submission port.
- The current backend code uses `smtp.starttls()`, which matches the STARTTLS flow
  normally used with port `587`.

Brevo also supports other ports, but be careful with this codebase:

| Port | Brevo use | Use in this app |
| --- | --- | --- |
| `587` | Default SMTP submission port | Recommended |
| `2525` | Alternative SMTP submission port | Usually works with STARTTLS, useful if `587` is blocked |
| `465` | SSL/TLS wrapped SMTP | Requires a code change to use `smtplib.SMTP_SSL` instead of `smtplib.SMTP` plus `starttls()` |

## 5. Configure Local Development

From the repository root:

```bash
cd project/backend
cp .env.example .env
```

Edit `project/backend/.env` and set:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=your-brevo-smtp-login
SMTP_PASSWORD=your-brevo-smtp-key
SMTP_FROM_EMAIL=admissions@yourdomain.com
SMTP_FROM_NAME=Python Bootcamp
```

Keep `.env` out of Git. It contains secrets.

Run the backend:

```bash
cd project/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Or run with Docker from `project/`:

```bash
docker compose up --build
```

`docker-compose.yml` already loads `backend/.env` for the backend service.

## 6. Configure Production

Set the same variables in your production host secret manager:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_LOGIN=your-production-brevo-smtp-login
SMTP_PASSWORD=your-production-brevo-smtp-key
SMTP_FROM_EMAIL=admissions@yourdomain.com
SMTP_FROM_NAME=Python Bootcamp
```

Production checklist:

- Use a domain email address for `SMTP_FROM_EMAIL`.
- Authenticate the sending domain in Brevo.
- Store `SMTP_PASSWORD` as a secret, not in committed files.
- Use separate SMTP keys for development and production.
- Rotate the SMTP key if it is exposed.
- Restart or redeploy the backend after changing SMTP environment variables.

## 7. Test SMTP Connectivity

First check that your machine or server can reach Brevo on port `587`:

```bash
nc -vz smtp-relay.brevo.com 587
```

If `nc` is unavailable, use OpenSSL:

```bash
openssl s_client -starttls smtp -connect smtp-relay.brevo.com:587 -crlf
```

You should see a successful TLS connection. If the command times out, the network
or hosting provider may be blocking the port.

## 8. Send A Test Email From This Backend

Use this only after `backend/.env` contains real SMTP credentials.

```bash
cd project/backend
set -a
source .env
set +a
python - <<'PY'
from app.core.config import get_settings
from app.services.email_service import EmailService

settings = get_settings()
EmailService(settings).send_email(
    to_email="your-test-recipient@example.com",
    subject="Brevo SMTP test",
    body="Brevo SMTP is working for the tuition registration backend.",
)
print("sent")
PY
```

If the script prints `sent`, check the recipient inbox and spam folder. Also check
Brevo's transactional email logs.

## 9. Test Through The Application

1. Start the backend and frontend.
2. Register a test student with an email inbox you control.
3. Confirm the registration email is delivered.
4. Complete a Razorpay test payment.
5. Confirm the payment success email is delivered with the invoice PDF attached.
6. Check backend logs for any SMTP exceptions.
7. Check Brevo transactional logs for delivery, bounce, block, or spam status.

The application logs email failures but does not roll back a verified payment if
email sending fails.

## 10. Common Problems And Fixes

### Authentication Fails

Symptoms:

```text
SMTPAuthenticationError
Authentication failed
535
```

Fixes:

- Make sure `SMTP_LOGIN` is the Brevo SMTP login from the SMTP tab.
- Make sure `SMTP_PASSWORD` is a Brevo SMTP key, not an API key.
- If the key was lost, generate a new SMTP key and replace `SMTP_PASSWORD`.
- Restart the backend after editing `.env` or deployment secrets.

### Connection Times Out

Symptoms:

```text
TimeoutError
Connection timed out
```

Fixes:

- Test connectivity with `nc -vz smtp-relay.brevo.com 587`.
- Try port `2525` if your host blocks `587`.
- Check outbound firewall rules on your server or hosting provider.

If you switch to port `2525`, keep the current code path with `starttls()`:

```env
SMTP_PORT=2525
```

### SSL Or TLS Error

Symptoms:

```text
ssl.SSLError
wrong version number
```

Fixes:

- Use `SMTP_PORT=587` with the current backend code.
- Do not use port `465` unless the backend is changed to `smtplib.SMTP_SSL`.

### Sender Rejected

Symptoms:

```text
Sender address rejected
From address rejected
```

Fixes:

- Verify the sender address in Brevo.
- Authenticate the sending domain.
- Make sure `SMTP_FROM_EMAIL` matches a sender/domain allowed by your Brevo account.

### Emails Go To Spam

Fixes:

- Authenticate your domain in Brevo.
- Use a real domain address for `SMTP_FROM_EMAIL`.
- Keep subject lines clear and non-spammy.
- Include useful plain text in the email body.
- Avoid sending many test emails to random addresses.
- Monitor Brevo logs for bounces and complaints.

### Invoice Attachment Missing

Fixes:

- Confirm the payment verification flow generated the invoice PDF.
- Check that `INVOICE_OUTPUT_DIR` is writable by the backend.
- Check backend logs around `Payment success email failed`.
- Confirm the file exists under `project/backend/generated/invoices` locally or
  `/app/generated/invoices` in Docker.

## 11. Security Notes

- Never commit `SMTP_PASSWORD`.
- Never paste the SMTP key into frontend code.
- Rotate keys when a developer leaves or a secret might have leaked.
- Use separate Brevo SMTP keys per environment.
- Use least exposure: only the backend should know the SMTP credentials.
- Avoid logging full environment variables or SMTP credentials.

## 12. When To Change The Code

The current implementation is correct for port `587`:

```python
with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=20) as smtp:
    smtp.starttls()
    smtp.login(settings.smtp_login, settings.smtp_password)
    smtp.send_message(message)
```

Change the code only if you intentionally want to use port `465`. In that case,
use `smtplib.SMTP_SSL` and do not call `starttls()` on the SSL connection.

Example shape:

```python
with smtplib.SMTP_SSL(settings.smtp_host, 465, timeout=20) as smtp:
    smtp.login(settings.smtp_login, settings.smtp_password)
    smtp.send_message(message)
```

For this app, staying on `587` is simpler and recommended.

## 13. Final Setup Checklist

- Brevo account is active.
- Brevo SMTP login copied from `Settings > SMTP & API > SMTP`.
- Brevo SMTP key generated and stored securely.
- `SMTP_HOST=smtp-relay.brevo.com`.
- `SMTP_PORT=587`.
- `SMTP_LOGIN` set to the SMTP login.
- `SMTP_PASSWORD` set to the SMTP key.
- `SMTP_FROM_EMAIL` verified or on an authenticated domain.
- Backend restarted after environment changes.
- Test email sent successfully.
- Registration email verified.
- Payment success email with invoice verified.
