# Gym Management App

Multi-tenant gym management platform: a Node.js REST API (`backend/`), a React + Vite web client (`frontend/`), shared Zod schemas and types (`shared/`) and a React Native (Expo) member app (`mobile/`). See `ARCHITECTURE.md` for the design and `PRODUCT_REQUIREMENTS.md` for requirements.

## Roles

- **Super Admin**: platform owner; manages gyms and platform subscriptions

Gym subscription renewals use Stripe Checkout once the initial period and setup fee have been paid. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `backend/.env`, register the webhook URL `/api/v1/gym-subscriptions/webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and configure the **platform's** payout bank account/IBAN in Stripe. The paying gym's IBAN is not the recipient. Without those keys development offers a clearly marked demo card renewal (no charge or IBAN transfer); production refuses demo renewal and disables checkout until Stripe is configured.

An unpaid gym keeps its services and member access for 14 full UTC calendar days after the due date. On day 15 the overdue cron sweep disables the gym; it runs on API startup and at 00:05, 06:05, 12:05 and 18:05 UTC when `AUTO_SUSPEND_UNPAID=true` (the production default). The owner retains Plan and billing access to renew and restore service. The development default leaves the automatic sweep off; the platform owner can run the overdue sweep manually from Subscriptions.
- **Gym Admin**: manages one gym (clients, memberships, attendance, products, programs)
- **Client**: gym member (membership, attendance, balance, programs)

## Tech Stack

| Layer      | Technology                                                    |
| ---------- | ------------------------------------------------------------- |
| Backend    | Node.js, Express 5, TypeScript (strict)                       |
| Database   | PostgreSQL + Prisma                                           |
| Auth       | Better Auth (cookie web, bearer mobile)                       |
| Validation | Zod (`shared/`)                                               |
| Frontend   | React 19, Vite, react-router, TanStack Query, React Hook Form |
| Styling    | Tailwind CSS                                                  |
| Quality    | ESLint, Prettier, Vitest                                      |

## Getting Started

Requires Node 20.11+ (Vite 6, Prisma 6 and Vitest 3 are the pinned majors for it; Vite 7 needs Node 20.19+) and Docker.

```bash
npm install
cp backend/.env.example backend/.env   # then fill in values
npm run db:up                          # start Postgres (Docker, host port 5433)
npm run db:migrate
npm run db:seed
npm run dev:backend                    # API on http://localhost:4000
npm run dev:frontend                   # web app on http://localhost:5173
```

Seeded accounts use the password `Password123!` (for example `owner@platform.test`, `admin@alpha.test`, `client@alpha.test`). Re-run `npm run db:seed` after schema changes. To give every client without it a dev starter credit (10000 ALL, or 1000 EUR/GBP, by the gym's currency), run `npm run db:credit`; it only adds to clients that don't have it yet, so run it again whenever you add clients. It refuses to run in production. If `prisma generate` fails with EPERM on Windows, stop the API first.

Check it works: `GET http://localhost:4000/health` returns `{ "status": "ok" }`, the seeded super admin, gym admin and client can sign in, and Gym A's admin cannot see Gym B's data.

## Commands (repo root)

```bash
npm run dev:backend    npm run lint         npm run db:up
npm run dev:frontend   npm run type-check   npm run db:migrate
npm run build          npm run test         npm run db:seed
```

Tests use a separate database: create `gym_app_test`, set its URL in `backend/.env.test`, run `npm run db:test:setup -w backend`, then `npm run test`.

## Project Docs

- `ARCHITECTURE.md` - design, layers, tenancy rules
- `claude.md` - quick project reference
- `mobile/GUIDE.md` - beginner guide to the mobile app (Expo, how to run it, how the code is organised)
- `mobile/README.md`, `mobile/API_CONTRACT.md` - how mobile consumes the API
- `.github/instructions/` - code rules per folder (backend, frontend, shared, mobile)
- `.github/skills/SKILLS.md` - code templates

## Environment Variables

| Variable             | Where    | Purpose                                   |
| -------------------- | -------- | ----------------------------------------- |
| `DATABASE_URL`       | backend  | PostgreSQL connection string              |
| `BETTER_AUTH_SECRET` | backend  | Secret used to sign sessions              |
| `BETTER_AUTH_URL`    | backend  | Public base URL of the API                |
| `PORT`               | backend  | API port (default 4000)                   |
| `CORS_ORIGINS`       | backend  | Comma-separated web origins (credentials) |
| `PLATFORM_DOMAIN`    | backend  | Domain gyms' subdomains live under (`alpha.<domain>`; default `localhost`) |
| `CUSTOM_DOMAIN_TARGET` | backend | Host a gym's own domain points its CNAME at (default `cname.<PLATFORM_DOMAIN>`) |
| `SUBSCRIPTION_GRACE_DAYS` | backend | Days after the due date before an unpaid gym is closed (default 7) |
| `AUTO_SUSPEND_UNPAID` | backend | Close unpaid gyms automatically every 6 hours (default: on in production) |
| `MAIL_ENABLED`      | backend  | `true` to really send email (off by default: mail is only logged, sign-up code is `111111`) |
| `SMTP_HOST`          | backend  | SMTP server for sign-up codes, client invites and gym approval notices (used only when `MAIL_ENABLED=true`; required in production) |
| `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | backend | Optional SMTP port (587), login and sender |
| `WEB_ORIGIN`       | backend  | Base web app URL for emailed sign-in and invite links (defaults to first CORS origin) |
| `VITE_API_BASE_URL`  | frontend | API origin; empty uses the dev proxy      |
