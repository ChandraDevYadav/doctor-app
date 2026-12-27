# Swasthya clinic platform

Swasthya is a Next.js clinic platform with a same-origin API and MongoDB persistence. It includes patient accounts, cookie sessions, doctor schedules, appointment requests, clinician records, notifications, clinic administration, public content, contact inbox, and newsletter subscriptions.

## Run locally

1. Install dependencies with `npm ci`.
2. Start MongoDB locally or provision a MongoDB database.
3. Copy `.env.example` to `.env.local` and set `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, and `ADMIN_SETUP_KEY`. Use a unique random session secret with at least 32 characters. Keep `.env.local` private.
4. Start the app with `npm run dev` and open the URL printed by Next.js (normally [http://localhost:3000](http://localhost:3000)).
5. Open `/admin/register` once and use `ADMIN_SETUP_KEY` to create the first administrator and clinic. The API refuses further bootstrap registrations after an admin exists. Remove or rotate the setup key after bootstrap.
6. Register patients at `/register`. An admin can create doctor accounts; doctors remain pending until approved.

To add fictional local demo data, run `npm run seed:demo` after configuring the development database. The seed is idempotent, refuses production mode, and provides at least 10 demo doctors, appointments, departments, services, feedback stories, contact messages, newsletter subscribers, and notifications. Appointments use only the existing synthetic portfolio test patient; the seed fails if that account is missing and never creates patient accounts or medical records. Demo doctor accounts use random inaccessible passwords; create real local doctor accounts through admin or the doctor application flow for sign-in.

The development server can start without MongoDB so public pages can be viewed. Database-backed API calls need MongoDB and a session secret. Password reset emails also require `RESEND_API_KEY` and `EMAIL_FROM`. Use `APP_URL` to set the externally reachable application base URL in deployments.

## API overview

- `GET /api/v1/health`
- Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/bootstrap-admin`, `POST /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- Account: `GET/PATCH /account`
- Public clinic data: `GET /patients/doctors`, `GET /patients/doctors/:id`, `GET /availability`, `GET /content/departments`, `/services`, `/specializations`, `/feedback-stories`, `/stats`
- Booking and care: `POST /patients/book`, `GET /appointments`, `PATCH /appointments/:id`, `GET/POST /records`, `GET/PATCH /notifications`, `GET/PUT /doctor/availability`
- Public forms: `POST /contact`, `POST /newsletter`
- Admin: `GET /admin/users`, `GET/PATCH /admin/clinic`, `GET/PATCH /admin/appointments`, `GET/POST /admin/doctors`, `PATCH/DELETE /admin/doctors/:id`, `POST /admin/doctors/:id/approve`, `GET /admin/analytics`, `GET/PATCH /admin/contact`, `GET/PATCH /admin/newsletter`
- Content management: `GET/POST/PATCH/DELETE /content/departments`, `/services`, and `/feedback-stories` (admin writes only)
- Patient assistant: `GET /ai/assistant` reports whether server configuration is ready; `POST /ai/assistant` supports general health information and a visit-preparation draft. Both modes send only recent chat messages to the configured Gemini or OpenAI API after explicit sharing consent. Gemini is selected when `GEMINI_API_KEY` is present; otherwise `OPENAI_API_KEY` is used. Chat messages and generated drafts are not saved in MongoDB. Models can be selected with `GEMINI_MODEL` and `OPENAI_MODEL`.

API handlers validate input and enforce roles. Login uses a signed HttpOnly, SameSite cookie with session version revocation. Passwords use Node.js scrypt with individual random salts. Appointment slots have a unique reservation key to prevent duplicate bookings; cancellation releases it. Doctor availability is checked when patients request a slot. MongoDB indexes are initialized on first database connection.

## Operational boundaries

- The setup supports one clinic per installation. Multiple clinic memberships, platform-wide administration, and staff roles are not implemented.
- Password recovery uses one-time, expiring reset tokens and only works after a verified email provider is configured.
- Medical notes are authored by approved doctors and available to the relevant patient. The optional assistant provides general health information or helps organize patient-supplied notes for a clinician visit; it does not diagnose, assess urgency, or prescribe. It is disabled until a Gemini or OpenAI API key is configured, requires consent before sending text, and must not receive identifying details or patient records.
- SMS, calendar, video visits, payments, email verification, automated reminders, audit-log UI, backups/restore, and formal privacy/legal review need deployment integrations or additional product work.
- Before real patient use, configure database access controls, TLS, encryption at rest, backups, retention, monitoring, and an appropriate privacy/security review. Never use real patient data in development.
