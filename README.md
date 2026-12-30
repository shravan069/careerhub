# CareerHub

**Live demo:** https://careerhub-5rhz.onrender.com

A recruitment platform that connects job seekers and companies: candidates search and apply for roles with a resume, recruiters publish jobs and move applicants through a hiring pipeline.

Built with Next.js (App Router), Prisma and PostgreSQL, styled with Tailwind CSS.

## Features

**For candidates**
- Browse and search open roles by keyword, location and employment type
- Read a full job page with company details and salary range
- Apply with a short note and a resume upload (PDF, DOC or DOCX, up to 5 MB)
- Track every application and its current stage from one dashboard

**For recruiters**
- Post a job and it appears on the public job board immediately
- See applicants per job with their note, profile and resume
- Move applicants through four stages: applied, shortlisted, hired, rejected
- Dashboard with counts for active jobs, applicants, shortlisted and hired
- Close and reopen a job without deleting it

**Accounts**
- Email and password sign-up with two roles, candidate and recruiter
- Sessions are signed HTTP-only cookies; passwords are hashed with bcrypt

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router, server components, server actions) |
| Database | PostgreSQL |
| ORM | Prisma |
| Styling | Tailwind CSS |
| Auth | bcrypt password hashing, HMAC-signed session cookie |
| File uploads | Next.js server action writing to local disk |

## Data model

- `User` — one row per account, with a `role` of `CANDIDATE` or `RECRUITER`
- `Company` — a recruiter's company; recruiters at the same company share it
- `Job` — title, description, location, work mode, employment type, category, salary range, owner
- `Application` — one row per candidate per job (unique constraint), with the uploaded resume, an optional note and a `stage`

## Running locally

```bash
# 1. Install dependencies
npm install

# 2. Point DATABASE_URL at a Postgres database
cp .env.example .env
# edit .env: DATABASE_URL and SESSION_SECRET

# 3. Create the schema and load demo data
npx prisma migrate deploy   # or: npx prisma db push
npm run seed

# 4. Start the app
npm run dev
```

The app runs on http://localhost:3000.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Candidate | `candidate@careerhub.dev` | `Demo@1234` |
| Recruiter | `recruiter@careerhub.dev` | `Demo@1234` |

The live demo seeds itself on first load with six companies, twelve open roles, six candidates and twelve applications spread across stages.

Seeded recruiters for other companies use `arun.kumar@bluepeak.example.com`, `meera.iyer@kestrel.example.com`, `sana.q@lumenhealth.example.com`, `dev.lead@stackline.example.com` and `hiring@orbitfinancial.example.com` — same password. All seeded candidates use `Demo@1234` too.

## Deployment

The app is a standard Next.js server and deploys to any Node host with a Postgres database. On Render, for example:

- **Build command:** `npm install && npx prisma generate && npx prisma db push --skip-generate && npm run build`
- **Start command:** `npm start`
- **Environment variables:** `DATABASE_URL`, `SESSION_SECRET`

The schema is pushed during the build, so a redeploy never wipes data. Seeding runs automatically the first time the app opens against an empty database (it is idempotent), or manually with `npm run seed`.

## Known limitations

- **Resume files live on the server's local disk** (`uploads/`). There is no object storage behind them, so on a host with an ephemeral filesystem the uploaded files are lost on redeploy or restart, and applications then show a "file no longer on the server" message. Wiring up S3 or similar would fix this; the schema already stores the file name and path, so only the storage layer would change.
- Resume uploads are validated by extension and size, not by scanning file contents.
- There is no email notification, password reset or email verification flow. Accounts are created and used inside the app.
- No pagination on the job board; it lists the 40 most recent matching roles.
- Free hosting tiers sleep when idle, so the first request after a quiet period can take up to a minute.
