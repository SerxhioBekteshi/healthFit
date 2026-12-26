---
description: Backend rules (Express + Prisma + Better Auth REST API for web and mobile). Applies when editing backend source or Prisma files.
applyTo: 'backend/{src,prisma}/**'
---

# Backend Instructions

Role, tenancy and billing rules apply whenever a task touches those domains. System design: `ARCHITECTURE.md`. Endpoint list for clients: `mobile/API_CONTRACT.md`.

---

## Architecture

- Node.js + Express 5 + TypeScript (strict, ESM). Entry `src/index.ts`, app factory `src/app.ts`.
- Layers: route (`src/routes/v1/<domain>.ts`) -> service (`src/services/<domain>/index.ts`) -> tenant-scoped Prisma.
- The API serves the Vite web app (session cookie) and mobile (bearer token). Never write logic that assumes a browser.
- Business rules and DB access live only in `src/services/<domain>/index.ts`. Routes stay thin: auth wrapper, parse, call service, `ok()`.
- Zod schemas and entity types come from `@gym/shared` (`@gym/shared/validation/<domain>`, `@gym/shared/types`). Do not redefine them here.

## Folder Structure

```
prisma/                      schema.prisma, migrations, seed.ts
src/
  index.ts, app.ts           bootstrap, middleware order
  config/env.ts              env parsing (PORT, CORS_ORIGINS, BETTER_AUTH_URL)
  auth/                      Better Auth config (cookie + bearer plugin)
  db/client.ts               Prisma singleton
  tenant/                    session, context (requireTenant/requirePlatform), scopedDb
  http/                      withTenant/withPlatform/ok/parseBody, errorHandler
  routes/v1/<domain>.ts      one Router per domain, mounted in routes/v1/index.ts
  services/<domain>/         index.ts (+ index.test.ts)
  payments/, utils/, errors.ts
```

- One kebab-case plural domain name is reused across layers (`clients`, `gym-admins`, ...). Never put several domains in one file or add flat files next to unrelated ones.
- Import with the `@/` alias (maps to `backend/src`) and by folder (`@/services/clients`). Keep files under 300 lines.

## Tenancy and Security

- Every tenant table has `gymId`; indexes start with `gymId`.
- `gymId` and `role` come from the session (cookie or bearer), never from body, query, URL or client headers.
- Services take a `TenantContext` and use `ctx.db` (tenant-scoped Prisma). Never import the raw Prisma client in a service.
- On creates pass `gymId: ctx.gymId` explicitly; the scoped db also forces it.
- Login accounts (User/Account) are not reachable through `ctx.db`; use the helpers in `src/tenant/` (`clientAccounts.ts`).
- Ledger changes run in one `ctx.db.$transaction` (Serializable when reading a balance) wrapped in `retryOnConflict`.
- Super admin cross-gym access uses explicitly named helpers only. Clients only reach rows tied to their own client profile.
- Return 404 (not 403) for rows that belong to another tenant.
- Never log secrets, tokens or password hashes.

## Routes and API

- Paths: `/api/v1/<resource>[/<id>|/<action>]`. Wrap every handler in `withTenant(roles, handler)` or `withPlatform(handler)` (they call `requireTenant`/`requirePlatform`); `/me` uses `requireUser`.
- Handler signature `(ctx, req, params) => Promise<ApiResult>`; return `ok(data, status?)`. Validate input with `parseBody(req, schema)`.
- Errors: throw `AppError` subclasses (`src/errors.ts`) or let `ZodError` bubble; `http/errorHandler.ts` maps them. Responses: success `{ data }`, error `{ message, code, issues? }`.
- Status codes: 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 422 validation, 500 server.
- Express 5 forwards async rejections; do not add try/catch just to call `next`.
- New gyms start with defaults created inside the same transaction as the gym (`gymService.createWithin`): the class timetable (`services/classes/defaults.ts`), the standard workout programs (`services/workout-programs/defaults.ts`, notes from `guides.ts`) and one location. Add new starting data there and in `seed.ts` through the same `createDefaults` helpers, never a second copy.
- Anonymous endpoints are the exception and rare: the gym owner sign-up request (`POST /signup-requests`) and the sign-in page's gym lookup (`GET /gyms/branding`, name, logo and country only) use `withPublic`, always behind a limiter from `http/rateLimit.ts`. Sign-in (`/api/auth/sign-in/*`) is rate limited in `app.ts`. Create a request's gym and admin only on approval (`signupRequestService.approve`, one transaction) and never return or log a `passwordHash`.
- Gym addresses and billing: `Gym.subdomain` (validated by `subdomainSchema`) is served at `<subdomain>.PLATFORM_DOMAIN`; a custom domain needs the add-on on the gym's subscription (`customDomainChange` in `services/gyms/domains.ts`) and stays `pending` until `verifyCustomDomain` finds its TXT record. `PlatformPlan` tiers are copied into `GymSubscription` (`termsFromPlan`); the first payment includes the setup fee (`amountDue`); `suspendOverdue` closes gyms unpaid past `SUBSCRIPTION_GRACE_DAYS`; member and location limits are checked with `services/gym-subscriptions/limits.ts` wherever a client or location is created or reactivated. Never decide a tenant from the host: only branding and allowed web origins use it.
- Client login links: `clientInviteService` (`POST /clients/:id/invite`, public `GET`/`POST /client-invites/:token`). Return the token only once from `issue`, store only `sha256(token)`, make it single use (claim the row with `updateMany ... usedAt: null`), expire it after 7 days, and answer unknown, used and expired links with the same 404. Accepting ends the user's sessions. Rate limit the public routes with `inviteRateLimit`. The gym never sets a client's password: `createClientSchema` has no password field and `createClientAccount` makes a user without a credential.
- Member self sign-up: `clientSignupService` (`/client-signups/*`, public routes behind `memberSignupRateLimit` or `inviteRateLimit`) and `communityService` (`/community/*`, `withCommunity` = a signed-in `client` whose `gymId` is null). They use the raw `PublicContext`/`CommunityContext` db on purpose (no tenant exists yet), so `gymId` must only come from the gym found by `Gym.joinCode` or by the gym row the member picks, never from the body. A gym's claim code is hashed in `Verification` (shared by `new` and `gym_client` sign-ups), lives 1 minute, burns after 5 wrong guesses, is emailed through `src/mail` (`sendMail`; real SMTP only when `MAIL_ENABLED=true`, which stays off by default; otherwise always `111111` and a console log) and is never returned by the API. `register` and `claim` consume it before creating anything. `requireTenant` still refuses a client without a gym.
- Several gyms per member: `Client` is unique on `userId + gymId` and `Client.priority` is the member's own order (1 = primary). `myGymService` (`/my-gyms`, `withMember`/`MemberContext`) is the only place that lists, ranks or switches a member's gyms; it uses the raw db on purpose, always filtered by the signed-in user's id, and switching only changes `User.gymId` after checking an active `Client` row in an active gym. Adding a client whose email already belongs to a client login (`createClientAccount`) gives that person a second `Client`, never a second `User`. `activatePrimary` runs from the Better Auth session hook and must never block a sign-in.
- Payment success is decided by the server (provider result or webhook), never by client input.
- Never accept, log or store a full card number, CVC or expiry. A card payment carries only `card: { brand: 'visa' | 'mastercard', last4 }` (`cardSummarySchema`), recorded in the ledger description and provider metadata through `withCard`/`cardMetadata` in `payments/`. Replace the simulated provider with a hosted/tokenized one before taking real money.
- A deposit amount only has to be a positive number (no upper cap); do not add one back.
- Client card payments (top-up and membership) are two steps and enforced here: `POST /payment-challenges` (`paymentChallengeService.start`) stores the validated request and issues a 6-digit code (hashed, 5 min, 3 attempts, one open challenge per member, single use); `POST /payment-challenges/:id/verify` charges through `balanceService.deposit` / `membershipService.subscribe` with `{ verified: true }`. Those services refuse a client card payment without `verified`, so the direct endpoints cannot bypass the code. Outside production the code is returned as `demoCode` because there is no SMS provider yet; never return it in production.
- Middleware order in `app.ts` matters: Better Auth handler is mounted before `express.json()`.
- Long lists (balance transactions, attendance history, membership history) are cursor-paged: a service method takes `{ cursor?, limit? }` (default 20, max 50), orders by the date and then `id`, fetches `take + 1` rows with `cursor: { id }, skip: 1`, and returns `{ <items>, nextCursor }` (`nextCursor` is the last returned `id`, or `null`). Add a new paged endpoint next to the plain list instead of changing the list's response shape, and cover the pages in a test. Filters belong in the same query: describe them in a shared Zod query schema (`balanceHistoryQuerySchema`), parse them with `parseQuery(req, schema)`, and apply them in the service as extra `where` conditions (dates in the gym timezone for timestamps; derived statuses such as `upcoming` and `expired` are matched by their dates).
- Every new or changed endpoint must update `mobile/API_CONTRACT.md`.

## Authentication

- Better Auth (`src/auth/auth.ts`): email/password, `disableSignUp` (accounts are created by our services: gym admins add clients without a password, members sign up through `client-signups`), `bearer()` plugin for mobile. Web uses the HTTP-only session cookie; mobile sends `Authorization: Bearer <token>` from the `set-auth-token` header.
- `trustedOrigins` and CORS come from `CORS_ORIGINS`; `set-auth-token` is an exposed header.
- Session resolution is `getSessionUser(req)` in `src/tenant/session.ts` (uses `fromNodeHeaders`).

## Membership Plans and Pricing

- A `MembershipPlan` is sold to one `gender` (`male` | `female`) with a `weeklyVisits` cap (0 = unlimited) and a term (`type`: monthly, three_months, six_months, yearly; or visit_based / personal_training, which have no weekly cap). Longer terms are cheaper per month; that saving is derived against the 1-month price of the same gender and frequency, never stored.
- Special offers live in the `price-offers` domain (`PriceOffer` with an inclusive gym-local date range and `PriceOfferItem` per plan, both in `TENANT_MODELS`). An item has a positive custom price that may exceed the standard price when it includes perks. `membershipPlanService` exposes every valid package as `plan.offers`; `placeMembership` charges the standard plan unless an explicitly selected `offerId` is valid for that plan and gym. Never take a price from the client or copy an offer price onto the plan.
- `Client.gender` is nullable for legacy rows. `placeMembership` rejects a plan whose gender differs from a known client gender, for admins and clients alike.
- Clients get plans through `membershipPlanService.list`: active plans of their own gender, or the common male standard grid when their gender is unset and the gym shares prices. Gender-specific extras stay unavailable until gender is set. Self-service purchase is `membershipService.subscribe` (client role): balance and card are paid at once, cash is not allowed for clients (only gym staff take cash); one pending membership (for example an admin-created bank transfer) at a time.
- Payment settings: `Gym.acceptCard`, `acceptBalance` and `acceptCash` (default true, at least one on) are read through `paymentSettingsService`. Call `assertAccepted(ctx, method)` before any charge or ledger debit (card, balance, cash; bank transfer and online are not configurable) and `assertBalanceInUse(ctx)` before a top-up. Staff memberships take `cash`, `card` (with its summary) or `balance`.
- Memberships never overlap: `placeMembership` is the only place that sets dates. Inside its Serializable transaction it calls `queuedStart`, so a new membership (subscribe, staff create, renew) starts on the requested date or the day after the client's last `active` membership ends, whichever is later. `MembershipStatus` also has a derived `upcoming` (paid, `startDate` after today) computed in `effectiveStatus` next to `expired`; the DB enum is unchanged. `findActiveForClient` (check-in) only returns started memberships. Dashboard counts use started memberships and skip clients who already queued the next one.
- `Membership.weeklyVisits` snapshots the plan cap; `attendanceService.checkIn` enforces it per local week (Monday start, gym timezone) inside the check-in transaction.
- Access: `accessSettingsService` (`Gym.cardsEnabled/lockersUseCard`; lockers existing at all is just data, not a flag), `memberCardService` (one active card per member, numbers upper case and unique per gym, `resolveClient` turns a scanned code into a member) and `lockerService` (`Locker.gender` separates changing rooms, unique on `locationId+gender+number`; `assign` picks the member's own gender when a number exists in both). A locker is taken only while an open visit (`attendance/open.ts`: not checked out, under 12 hours) holds it via `Attendance.lockerId`, so there is no occupied flag to keep in sync; assigning runs in a serializable transaction. `attendanceService.scan` toggles check-in and check-out and refuses a repeat within 60 seconds. `genderSettingsService` (`Gym.samePricesForGenders`, `Gym.sameLockersForGenders`) makes `savePriceGrid` and `lockerService.createRange` mirror to both genders when each is on, independently. `MemberCard` and `Locker` are in `TENANT_MODELS`.
- Prices are `Decimal` in the gym's currency (`Gym.currency`: ALL, EUR or GBP, derived from the country in `gymService` and never taken from client input); do not add currency conversion. Payment providers get `currency` from `paymentSettingsService.currencyOf(ctx)`; platform totals are grouped per currency.
- The standard price list is saved per gender in one call (`PUT /membership-plans/price-grid` -> `membershipPlanService.savePriceGrid`): a cell updates or creates the plan for (gender, weeklyVisits, term), an empty cell deactivates it (plans are never deleted because memberships reference them). Extras (daily pass, visit packs, personal training) use the plan CRUD endpoints.
- Price list content lives in the `price-lists` domain: notes (`PriceListNote`) and photos (`GymPhoto`, files under `UPLOADS_DIR/<gymId>/`, served read-only at `/uploads`). Uploads are raw bytes (`image/jpeg|png|webp`, 5 MB) behind `requireRole` + `express.raw`; the type is detected from the file signature (`utils/images.ts`), the file name is generated, and the client-declared name or type is never trusted. New tenant models must be added to `TENANT_MODELS` in `tenant/scopedDb.ts`.

## Prisma

- Schema in `prisma/schema.prisma`; changes only through migrations (`npm run db:migrate`). Never edit applied migrations.
- Models PascalCase singular. Use `$transaction` when a change and its ledger entry must succeed together.
- Seed data in `prisma/seed.ts` includes at least two gyms to exercise tenant isolation.
- Money is `Prisma.Decimal`; no float arithmetic. Serialize at the API boundary.

## Testing

- Vitest, tests beside the code (`src/services/<domain>/index.test.ts`), against the separate test DB (`.env.test`, `npm run db:test:setup`).
- Required coverage: tenant isolation (Gym A vs Gym B), role guards, ledger integrity, check-in rules.

## Environment

- `backend/.env` (never committed): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `PORT`, `CORS_ORIGINS`, optional `UPLOADS_DIR` (default `backend/uploads`, git-ignored). Keep `.env.example` current and document new variables in `README.md`.

## Adding or Changing a Feature

1. Types in `shared/src/types/<domain>/index.ts` (+ barrel) and Zod schema in `shared/src/validation/<domain>/index.ts`.
2. Service `src/services/<domain>/index.ts` using `ctx.db`, with a cross-tenant test.
3. Router `src/routes/v1/<domain>.ts`, mounted in `src/routes/v1/index.ts`.
4. Add the endpoint to `mobile/API_CONTRACT.md`.
5. Frontend follows `frontend.instructions.md`.
6. Run `npm run type-check`, `npm run lint`, `npm test` from the repo root.
