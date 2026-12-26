# Architecture

Monorepo with a standalone Node.js REST API, a React + Vite web client and a (planned) mobile app. One shared PostgreSQL database accessed through Prisma. Shared multi-tenancy: every gym is a tenant and every tenant row carries `gymId`.

```
frontend (Vite SPA) ─┐
                     ├─ HTTP /api/v1, /api/auth ─> backend (Express) ─> Prisma ─> PostgreSQL
mobile (planned)    ─┘
shared (@gym/shared): Zod schemas + types imported by backend and frontend
```

## Stack

| Concern    | Choice                                                              |
| ---------- | ------------------------------------------------------------------- |
| Backend    | Node.js 20, Express 5, TypeScript (strict), tsx (dev), tsup         |
| Database   | PostgreSQL (local Docker in dev), Prisma 6                          |
| Auth       | Better Auth: HTTP-only cookie (web) + bearer plugin (mobile)        |
| Validation | Zod, defined once in `shared/`                                      |
| Frontend   | React 19, Vite 6, react-router-dom 7, TanStack Query, RHF, Tailwind |
| Tests      | Vitest (backend)                                                    |

## Layers

```
React UI -> frontend/src/hooks/<domain> (React Query)
         -> frontend/src/services/<domain> (fetch over /api/v1)
         -> backend/src/routes/v1/<domain>.ts (thin: auth wrapper, parse, call service, ok())
         -> backend/src/services/<domain> (business rules; the only code that talks to the DB)
         -> backend/src/tenant/* (tenant-scoped Prisma client)
         -> Prisma -> PostgreSQL
```

The REST API is the only server surface. The mobile member app (`mobile/`, Expo + React Native, clients only) calls the same `/api/v1` endpoints with a bearer token (contract: `mobile/API_CONTRACT.md`).

## Folder structure

```
backend/
  prisma/                 schema.prisma, migrations/, seed.ts
  src/
    index.ts, app.ts      bootstrap; middleware order (helmet, cors, Better Auth, json, /api/v1, errors)
    config/env.ts         PORT, CORS_ORIGINS, BETTER_AUTH_URL
    auth/                 Better Auth config (+ credential helpers)
    db/                   Prisma singleton
    tenant/               session, context (requireUser/requireTenant/requirePlatform), scopedDb, clientAccounts
    http/                 withTenant/withPlatform/ok/parseBody, errorHandler
    routes/v1/            one Router per domain + index.ts
    services/<domain>/    index.ts business logic, tests beside it
    payments/, utils/, errors.ts
frontend/
  index.html, vite.config.ts (dev proxy /api -> :4000)
  src/
    main.tsx, routes/index.tsx   router, role shells (AuthShell), public/login guards
    views/<area>/[<domain>/]     page components by area: gym/, super-admin/, client/, auth/, landing/; a page's own drawers/forms sit beside it
    components/                  ui/ (Drawer, Modal, Table, ...), common/, landing/, shared domain UI
    layouts/                     BaseLayout (sidebar shell), AuthShell (session + role redirect)
    hooks/<domain>/              React Query hooks
    services/<domain>/           fetchers; api/ is the fetch wrapper, auth/ the Better Auth client
    providers/, styles/, utils/constants/<name>/
shared/
  src/types/<domain>/index.ts + barrel index.ts
  src/validation/<domain>/index.ts
mobile/                   Expo (React Native) member app: src/app (screens), components/ui, hooks, services; GUIDE.md, API_CONTRACT.md. Not an npm workspace (own node_modules, Node 22)
docker-compose.yml        Postgres
```

Domain-first rule: the same kebab-case plural domain name (`clients`, `gym-admins`, `memberships`, ...) names the folder in every layer. Rules and the new-feature checklist: `.github/instructions/*.instructions.md`.

## Roles

- `super_admin`: platform owner. `gymId` is null. May query across gyms only through explicit helpers.
- `gym_admin`: manages exactly one gym (one tenant), which can have several locations (see "Gym locations").
- `client`: gym member. Sees only their own records inside their current gym. One login can belong to several gyms (see "Several gyms per member").

## Tenancy rules (non-negotiable)

1. Every tenant table has `gymId` and an index starting with `gymId`.
2. `gymId` comes from the session, never from the request body, query, or URL.
3. Services never use the raw Prisma client. They receive a `TenantContext` (`{ user, gymId, role, clientId, db }`) where `db` is a Prisma client extension that injects `gymId` into every read and write, including inside interactive transactions. The only exception is the explicit helpers in `backend/src/tenant/` that manage login accounts, which take `gymId` from the context.
4. Cross-tenant access (super admin) uses explicitly named helpers, never a flag on the scoped client.
5. Clients are further restricted to rows where `clientId` is their own profile.
6. Authorization happens on the server for every request. Hiding UI is not authorization.
7. Tests must prove Gym A cannot read or write Gym B data for every model.

## Auth

Better Auth with the Prisma adapter and email/password (`disableSignUp` for Better Auth's own endpoint; accounts are created only by our services). The session user carries `role` and `gymId`.

- Gym owners do not create accounts themselves: they send a sign-up request from the public `/sign-up` page (`SignupRequest`, a platform-level table with a hashed password). The super admin reviews it under "Requests" and approves (one transaction creates the gym with its default timetable, workout programs and location, plus the owner's `gym_admin` login) or rejects it. There is no email service yet, so the owner is not notified.
- Clients get in two ways, and a gym never sets or sees a client's password:
  - **The gym adds them**: the admin enters name, email, phone and gender (no password). That creates the client without a credential (`Client.hasLogin` false, shown as "Invite pending"). The admin then creates a one-time invite link (`ClientInvite`, `POST /clients/:id/invite`) and shares the URL or its QR code (`ClientInviteDialog`), or emails it to the client from the same dialog (`POST /clients/:id/invite/send`, built from `WEB_ORIGIN`). The client opens `/invite/<token>` (`AcceptInvitePage`), chooses a password and signs in. The token is random, only its SHA-256 is stored, it works once and expires after 7 days; a new link replaces the old one and doubles as a password reset (sessions are ended). Anonymous access to it is rate limited.
  - **They sign up themselves** (web `/join`, `/join/<joinCode>` and the mobile app; `clientSignupService`): the member fills in one form first (first name, surname, email, phone, gender, country, password), then the email is looked up (`POST /client-signups/lookup`). An email that already has a login is sent to sign in. A new email, or one a gym already added (a `client` user without a credential), is **verified by a 6-digit code emailed to it** (`backend/src/mail`, SMTP via `SMTP_*`; a hashed row in `Verification` that lives 1 minute, burns after 5 wrong guesses and cannot be re-sent within 20 seconds; outside production no mail is needed and the code is always `111111`). With the code a new member's account is created (`POST /client-signups`), and a gym's client sets their password and keeps the one they typed (`/client-signups/claim`). Nothing is created before the code is right.
  - Every gym has a permanent `Gym.joinCode` (the "invite all the time" link and QR, `GymJoinDialog` on the Clients page, replaceable by the owner). Signing up through `/join/<joinCode>` makes the person a client of that gym; `gymId` comes from the code, never from the request. Without a code they join the **community**: a `client` user with `gymId` null and no `Client` row (`User.phone`, `User.gender` and `User.country` keep what they entered). A community member can only list the active gyms and pick one (`communityService`, `/community/*`, `withCommunity`); the list is filtered to one country (`?country=`, `all` for every country, default the member's own `User.country`) so the gyms nearby come first. Picking creates their `Client` in that gym and sets `User.gymId` in one transaction, after which they are an ordinary member. If a gym admin adds a client whose email belongs to a community member, that person is linked to the gym and keeps their password.
- Rate limiting (`backend/src/http/rateLimit.ts`, express-rate-limit, per client IP, memory store): wrong sign-in attempts (`POST /api/auth/sign-in/*`, 10 per 15 minutes), sign-up requests (5 per hour) and member sign-up steps (20 per 15 minutes) answer `429`. Behind a reverse proxy set `TRUST_PROXY` to the number of proxies, and use a shared store (for example Redis) when running several API instances.

- Web: HTTP-only session cookie. In dev the Vite proxy keeps the SPA and API same-origin; when hosted separately set `CORS_ORIGINS` (backend) and `VITE_API_BASE_URL` (frontend) and serve both under the same site so the cookie is first-party.
- Mobile: sign in at `/api/auth/sign-in/email`, read the `set-auth-token` header, send `Authorization: Bearer <token>`.
- `backend/src/tenant/session.ts` resolves either from the request headers; real checks live in `requireTenant`/`requirePlatform`. The frontend `AuthShell` only redirects.

## Several gyms per member

- A person is one `User` (one login) and one `Client` row per gym they belong to (`Client` is unique on `userId + gymId`). Money, memberships, visits and programs stay per gym, so tenancy is unchanged: `User.gymId` is simply the gym the member is **currently** in, and `requireTenant` still resolves `gymId` from the session and the matching active `Client` row. Switching gym changes `User.gymId`, so it applies on every device at once (web cookie and mobile bearer both read it from the database).
- A member ends up in a second gym when a gym admin adds a client whose email already belongs to a client login (`createClientAccount` gives them a `Client` in that gym and keeps their password and current gym; only a community member's `gymId` moves to the new gym).
- The member orders their gyms with `Client.priority` (1 = primary, 2 = secondary, 3 = third, `null` = not ranked yet). `myGymService` (`/my-gyms`, `withMember`, `MemberContext`) lists the gyms with the running or next membership, ranks one (`PUT /my-gyms/rank` moves a gym and renumbers the rest) and switches the current one (`PUT /my-gyms/current`). It uses the raw db on purpose (a member's gyms span tenants) and is tied to the signed-in user's own rows. `needsPrimary` is true when there are several gyms and none has priority 1: the web `PrimaryGymDialog` and the mobile `PrimaryGymSheet` then ask which gym to show as the primary one (it also becomes the current gym). Profile > "My subscriptions" (`MyGymsDrawer`, mobile `MyGymsSheet`) lists the gyms, switches between them and changes the order.
- Signed-in clients can also explore other active gyms in their sign-up country (`GET /my-gyms/explore`; legacy accounts fall back to their current gym's country), excluding those they already joined. The list defaults to their current gym's city (`Gym.location`), offers a picker of registered cities or all cities in the same country, and loads 20 gyms at a time by cursor. `POST /my-gyms/join` checks that country and gym on the server, creates or links their own client profile and switches their current gym; it does not purchase anything or email anyone. Web "Explore gyms" in the client menu and mobile Profile > "Explore gyms" then take them to the usual membership page to choose a plan. With multiple gyms, the primary choice is prompted only when no primary has been set; dismissing it affects only that app visit.
- At sign-in a Better Auth session hook (`myGymService.activatePrimary`) puts the member in their primary gym when they chose one.
- Locations never split a member's data: check-in, the weekly limit and the membership are per gym and per client, whichever `GymLocation` the visit happens at.

## Gym locations

- An owner with several gyms is still one tenant: the gym (`Gym`, one `gymId`) has any number of `GymLocation` rows (`name`, `address`, `phone`, `latitude`, `longitude`, optional Google Maps `mapUrl`, `isActive`). Tenancy, plans, memberships, balance, products and closures stay gym-wide, so a member has one account and one weekly limit and the visits count the same wherever they train.
- The owner sets the pin on `components/gym-locations/MapPicker` (react-map-gl with maplibre-gl, raster OpenStreetMap and Esri satellite tiles in `mapStyles.ts`, no API key; click or drag the pin) inside the location drawer; members see a fixed `LocationMap` plus an "Open in Google Maps" link (`utils/maps` `locationMapLink`: the pasted `mapUrl`, else a link built from the pin). Both map components are lazy-loaded because maplibre-gl is large.
- The gym admin manages them on "My gyms" (`GymLocationsPage`, `/gym-locations`) and sets the gym-wide seven-day opening schedule in a large modal opened above the locations table (`/opening-hours`, local `HH:MM`; closed days have null times). Until saved, the daily `Gym.opensAt`/`closesAt` window applies every day; its default is 06:00-23:00. Check-in and new or reactivated classes must fit the saved opening days and hours; changing hours is refused when an active class would fall outside them. Members see the gym name with its first price-list note underneath, then photos, opening hours and active locations under "Gym details" (`ClientLocationsPage` on web, `/locations` on mobile). Both show pinned maps where coordinates exist; locations without a pin explain why no preview is available and link to directions using the address. Locations are never deleted, only closed, and the last active one cannot be closed. `gymService.create` adds a `Main` location and the migration gave every existing gym one.
- Check-in records where the member trained: `Attendance.locationId` (nullable for older rows). `attendanceService.checkIn` resolves it through `gymLocationService.resolveForCheckIn`: one active location is used automatically, several require `locationId`. The attendance desk offers a "Checking in at" select when there is more than one and remembers the choice on the device.

## Cards, check-out and lockers

- Access is configured per gym (`Gym.cardsEnabled`, `lockersUseCard`, both off by default; `accessSettingsService`, `/access-settings`). `lockersUseCard` only decides how a locker is locked (member card vs key/padlock) and needs `cardsEnabled`; whether a gym has lockers at all is just whether it added any, there is no separate on/off for that. The gym admin sidebar has one `Settings` page (`SettingsPage`, `/settings`) with a card per topic (payment, access, gender) built on the shared `components/common/SettingsCard`, and one `Cards & lockers` page (`CardsLockersPage`, `/cards-lockers`) with a tab (`Segmented`) switching between `MemberCardsSection` and `LockersSection`.
- A card (`MemberCard`, domain `member-cards`) is the usual gym card or fob: the reader (often a USB reader that types into the focused field) sends its number. It belongs to one member; issuing a card retires that member's previous active one (lost or replaced), a blocked card stays on record so its number is never reused, and numbers are stored upper case and unique per gym.
- Check-in and check-out share one door action: `attendanceService.scan` takes a code that is a card number (when cards are on) or the member code (the QR), and toggles by the member's open visit (`services/attendance/open.ts`: not checked out and under 12 hours old). A second scan within 60 seconds is refused as a double scan. The attendance desk (`AttendancePage`, `/attendance`) only has this one scan field; there is no locker UI there. `checkIn` and `checkOut` (`POST /attendance/check-out`, also for a member on their own dashboard) stay as explicit actions. Check-in rules (hours, closures, weekly limit, visit packs) are unchanged.
- Lockers (`Locker`, domain `lockers`) belong to a gym location **and a gender** (`Locker.gender`; changing rooms are separated, so a men's and a women's locker can share a number — unique on `(locationId, gender, number)`), added in ranges with an optional prefix in `LockersSection`. A locker is not stored as taken: it is taken while an open visit holds it (`Attendance.lockerId`), so checking out frees it, and `lockerService.assign` checks the visit and the locker inside a serializable transaction, picking the member's own `client.gender` when a number exists in both rooms (asks to set it first if it is unknown and ambiguous). `lockersUseCard` decides who can take one: with a key or padlock the member enters their own locker number on their dashboard; with card lockers only the card number sent from the locker reader or the desk is accepted, and a member cannot self-assign. There is no staff "give it out" action: a member always chooses their own locker when they go in. Staff can still free a locker early (`LockersSection`'s `Release` row action). The member dashboard (`AccessPanel`) shows their card, whether they are checked in, the locker number and a check-out button.
- Gender settings (`Gym.samePricesForGenders`, `Gym.sameLockersForGenders`, each on by default; `genderSettingsService`, `/gender-settings`) let a gym keep one configuration for men and women instead of two, one per concern: when `samePricesForGenders` is on, `membershipPlanService.savePriceGrid` writes the standard price grid to both genders regardless of which one was edited and the configuration shows a single price grid; the special-offer drawer groups matching standard plans into one choice and saves both gender-specific plan IDs so both members see the offer. When `sameLockersForGenders` is on, `lockerService.createRange` mirrors a new locker range to both changing rooms. Existing gyms without gender-specific price grids or lockers adopt these defaults through migration; established separate configurations remain unchanged. The two settings are independent (a gym can share one and not the other). Extras (visit packs, personal training) and the locker's active/removed state are never mirrored.

## Membership plans and pricing

The special-offer editor selects standard plans by weekly visits and term, then starts each package at its regular price for the owner to customize. A discount is optional and can be applied to selected plans later (450 at 10% becomes 405); premium-package prices may exceed the regular price.

- A plan (`MembershipPlan`) is defined by `gender` (`male` | `female`), `weeklyVisits` (3x, 4x, 5x, 6x per week, or 0 for unlimited), a term (`type`/`durationDays`: 1, 3, 6, 12 months) and a `price` in the gym's currency (ALL, EUR or GBP, from its country). Visit packs and personal training are separate plan types without a weekly cap.
- Longer terms of the same gender and frequency are cheaper per month (for example male 4x per week: 1 month 5000 ALL, 3 months 13000 ALL). The UI derives that saving against the 1-month price; nothing extra is stored.
- Special offers (`PriceOffer` + `PriceOfferItem`, domain `price-offers`, `/api/v1/price-offers`) are optional, limited-time packages set by the gym admin on Clients > Pricing (`PriceOffersSection`, `PriceOfferFormDrawer`). An offer has a name, optional ordered inclusions (up to 12 perks, shared by its plans), an aligned icon choice per perk (the editor's icon dropdown; existing offers default to `badge`), an inclusive date range in the gym timezone, a pause switch and one item per plan with a positive custom price; premium perks can cost more than the regular plan. Its `paletteId` defaults to Silver & Gold; paid custom-domain gyms can also choose single-colour Silver, Gold, Ruby, Emerald, Sapphire or Amethyst, or the existing Emerald & Champagne and Sapphire & Copper combinations. The server refuses non-default choices without the add-on and returns the default effective palette if it lapses, while keeping the saved choice. The same dark/light palette tokens render on web and mobile. One item can be a 6x weekly Premium Gold package at 500 with drinks while the standard plan costs 450; multiple items form a seasonal list. Status (`active`, `scheduled`, `ended`, `paused`) is derived. `membershipPlanService.list` returns every valid package as `plan.offers` while preserving the standard `price`. A purchase without `offerId` charges the standard price; with `offerId`, `priceOfferService.resolveForPurchase` checks that the package is still valid for the selected plan and gym and determines the price. `placeMembership` snapshots the paid price, offer name and inclusions, so deleting or ending a package never changes a purchased membership. Renewals use the standard price. Admins see the themed offer board while configuring and a live preview in the editor. Web and mobile clients see separate themed offer cards with the chosen icon for each inclusion and an explicit subscription action, while all standard plans remain available; the base price is struck through only when the package is cheaper. Purchases use the usual balance or verified-card flow.
- Gym admins configure the standard price list under Clients > Pricing: a table with weekly frequency across and term down, one price per cell, per gender (`PriceMatrixEditor`), plus extras (daily pass, packs, personal training), free-text notes and photos. With shared prices enabled, the gender switch is hidden and the one table writes both genders; gender-specific extras remain separately editable in the same section. The gym sidebar groups Dashboard, Clients (Directory, Pricing, Attendance), Programs (Workouts, Classes), Operations (Locations, Products, Staff, Closures, Cards & lockers), and Settings. The Clients table shows each gym client once, with their account status and their active or next membership's period, visits and payment. Review opens their profile and membership records, with confirmation, renewal and cancellation actions; assign sells a new membership. `/memberships` redirects to `/clients` for existing links. Membership rows remain separate in the database so a client can have an upcoming queue and history without duplicating people in the UI. Clients see the same price table on Membership (`ClientMembershipPage`, together with their current membership and the gym photos) and tap a price (for example 5x per week for 6 months) or an extra to subscribe (`SubscribeDialog`); only active plans of their own gender show. A legacy client without a recorded gender sees the common male grid and can subscribe when prices are shared; when prices differ the gym must first set their gender.
- The table is saved in one call per gender (`PUT /api/v1/membership-plans/price-grid`). Notes and photos belong to the `price-lists` domain; photo files are stored under `UPLOADS_DIR/<gymId>/` and served at `/uploads` (public, unguessable names).
- Clients subscribe themselves with credit (balance) or card; the membership is paid at once. Cash is never a client option (gym staff only), and a pending membership such as a bank transfer blocks a new self-subscription until the gym confirms it. The server rejects plans of the other gender.
- The owner decides how members can pay in the payment settings (`Gym.acceptCard`, `acceptBalance`, `acceptCash`, all on by default, at least one stays on; `SettingsPage`, `/settings`). `paymentSettingsService.assertAccepted` is called before any payment is taken (`placeMembership`, balance deposit, product sale, payment challenge), and balance credit off also blocks top-ups. Staff can record a membership with cash, card or balance at the counter, so a gym that turns cash off can still sell. The member screens read `GET /payment-settings` and show only the ways that are on.
- Memberships queue instead of overlapping. `placeMembership` (backend `services/memberships`) starts every new membership (self-service, staff assign, renew) the day after the client's last paid membership ends, or on the requested date when that is later, and reads that inside its Serializable transaction. Example: 4x for 1 month, another bought two weeks before it ends, then a 4x 6-month offer later: each starts the day after the previous one ends. `MembershipStatus` has a derived `upcoming` (paid, not started); only the `active` one allows check-in. The client Membership page lists the queue (`MembershipQueue`: order, plan, start and end dates, price, time left), `SubscribeDialog` says when the new plan will start, and the gym dashboard counts only started memberships and does not flag a membership as expiring when the next one is already queued.
- `Membership.weeklyVisits` snapshots the cap; check-in refuses visits beyond it within the local week (Monday to Sunday in the gym timezone).

## Money and payments

- Amounts are `Decimal` in the DB; never floats.
- Client balance is the sum of `BalanceTransaction` ledger rows. No mutable balance column.
- Ledger writes and the business change they belong to (for example membership activation) happen in one transaction.
- The server decides whether a payment succeeded. Online payments are confirmed by provider webhooks, never by the client.
- Card payments (top-up and membership) use a card form in the browser (Visa or Mastercard); only the brand and last 4 digits reach the API and the ledger description. The provider is simulated and always succeeds; a real provider with hosted fields and a webhook replaces it later. A top-up amount has no upper cap.
- A member's card payment needs a one-time code before the server charges it (3-D Secure style): start a payment challenge, enter the 6-digit code, then the payment runs. Codes are hashed, expire after 5 minutes, allow 3 attempts and work once. There is no SMS provider yet, so outside production the code is shown in the UI (`demoCode`).
- Platform billing (`GymSubscription`, `GymSubscriptionPayment`) is separate from gym memberships (`Membership`) and must never be merged.

## API conventions

- Paths: `/api/v1/<resource>[/<id>|/<action>]`; auth under `/api/auth`; health at `/health`.
- Success: `{ data: T }`. Error: `{ message, code, issues? }`.
- Status codes: 401 unauthenticated, 403 forbidden, 404 not found (also for other tenants' rows), 409 conflict, 422 validation, 429 too many attempts, 500 server.
- Inputs are validated with the shared Zod schema in the route before calling a service.
- Long histories use cursor pagination: `GET /balance`, `GET /attendance/history` and `GET /memberships/history` return `{ <items>, nextCursor }` (newest first, 20 per page, `?limit=` up to 50, `?cursor=`). The service fetches `take + 1` rows ordered by the date and `id`, and `nextCursor` is the last returned `id` or `null`. The plain list endpoints stay as they are for screens that need everything. The paged endpoints also take filters, validated with a shared query schema (`balanceHistoryQuerySchema`, `membershipHistoryQuerySchema`, parsed with `parseQuery`): transactions by date range and amount range, membership history by status and by the period it overlaps.

## Languages and currency

- A gym has a `country` (`AL`, `GB`, `IT`, `DE`, `GR`; super admin sets it in the gym form, a sign-up request carries it). The country decides the starting language of its admins and members (Albanian, English, Italian, German, Greek, `utils/constants/countries`) and, once, the gym's currency. `Gym.currency` (`ALL`, `EUR`, `GBP`) is stored: the server derives it from the country when the gym is created or its country changes (`COUNTRY_CURRENCIES` in `shared`, applied by `gymService`), also for approved sign-ups, and it never follows a user's language: a German gym pays in EUR even when a member reads the app in English. The country (and so the currency) is locked (`Gym.countryLocked`) once the gym has any plan, product, membership, balance transaction, sale or platform subscription/payment, because amounts are never converted. `GET /me` returns `gymCountry` and `gymCurrency`; `hooks/session` applies the stored currency and the country's language when the session loads. A user can switch language with `components/common/LanguageSwitcher` (kept on the device); the choice wins over the country but not over the currency. Payment providers receive the gym currency in `PaymentIntent.currency`. The platform owner sees gyms of several currencies: subscription and payment rows carry `currency`, and platform totals are grouped per currency (`MoneyTotal[]`, `formatMoneyTotals`), never summed across currencies.
- `frontend/src/i18n` and `mobile/src/i18n`: the English text is the key (`t('Create client')`), so English needs no dictionary and a missing translation shows English. The dictionaries are flat `sq/it/de/el` maps kept once in `shared/src/i18n/<language>/index.ts` and used by both apps. `t()` translates now; `msg()` marks text declared at module level (constants, option lists) and `translated({...})` builds label maps, both translated where shown. On the web a language or currency change remounts the app (`providers/I18nProvider`), so plain `t()` calls are enough; the mobile app redraws the components that call `useTranslation()`. Dates and numbers use the current locale through `utils/format`.
- API and shared validation messages stay English in the backend and `shared/`; `FormField` (web), `FormTextField` (mobile) and the API clients translate the known ones. `npm run i18n:check` lists every text of both apps (`t()`, `msg()`, mutation `meta.success`, shared validation messages, thrown API errors) and fails when a language misses one; `-- --prune` removes unused entries.
- The public landing page is English only and does not use `t()`.

## Frontend feedback

- Every API result shows a toast (`components/ui/Toaster`, store in `utils/toast`, mounted once in `main.tsx`). `providers/QueryProvider` wires it into React Query: each mutation toasts its `meta.success` message and any error; a failed query with no cached data toasts its error (not 401s, not queries marked `meta: { silent: true }`). Hooks therefore set `meta: { success: '...' }` on every `useMutation`, and pages keep inline errors only where they help inside a form.
- History lists load lazily: `useInfiniteQuery` hooks (`useBalance`, `useAttendanceHistory`, `useMembershipHistory`) return `pagination`, and the list renders `components/ui/LoadMore` inside a scrolling container that loads the next page when its end comes into view. Filters sit in the card title (`components/ui/FilterBar`, a Filter button that opens the inputs over the list): the page keeps the draft filters in state, debounces them with `hooks/debounce`, and passes them to the hook, whose query key includes them.

## Environment

- `backend/.env` (never committed): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `PORT`, `CORS_ORIGINS`; for gym addresses and billing `PLATFORM_DOMAIN`, `CUSTOM_DOMAIN_TARGET`, `SUBSCRIPTION_GRACE_DAYS`, `AUTO_SUSPEND_UNPAID`. Tests use `backend/.env.test`.
- `frontend/.env`: optional `VITE_API_BASE_URL` (empty in dev). Only `VITE_` variables reach the browser; no secrets.

## Gym addresses, plans and billing

One deployment serves every gym (one API, one database); the platform owner pays for hosting and one domain, and each gym pays the platform.

- **Address**: a gym is reached at `<subdomain>.<PLATFORM_DOMAIN>` (one wildcard DNS record and certificate; nothing to create per gym). `Gym.subdomain` is set by the super admin when creating a gym or approving a sign-up request (`approveSignupRequestSchema`; DNS-label rules and reserved names in `subdomainSchema`). The host only decides branding: `GET /gyms/branding?host=` (public, `gymService.brandingForHost`) lets `LoginPage` show the gym's name and logo; `gymId` and role still come only from the session. `tenant/origins.ts` accepts a gym's own addresses as web origins (CORS and Better Auth `trustedOrigins`).
- **Custom domain** (paid add-on): allowed only when the gym's subscription has `customDomainPrice`. The super admin enters the domain in the gym form; `gymService` makes it `pending` with a random token; the gym publishes a CNAME to `CUSTOM_DOMAIN_TARGET` and a TXT record `_healthfit-verify.<domain>` = `healthfit-verify=<token>`; `POST /gyms/:id/verify-domain` checks the TXT record and marks it `verified`. Only verified domains serve the gym. Dropping the add-on clears the domain. The TLS certificate for a custom domain is issued by the reverse proxy (for example Caddy on-demand TLS or Cloudflare for SaaS), not by this app.
- **Plans** (`PlatformPlan`, super admin > Plans): tiers priced in one currency with monthly and yearly price, one-time setup fee, custom domain add-on price and a location limit (members are not limited). A subscription copies the terms (`termsFromPlan`), so later edits never change what a gym already pays. Super admin can also set a fully custom deal.
- **Pricing model** (the same idea as a one-off website build, but shared): a gym pays a one-time **setup fee** (lower than a custom build, because the platform is already built and multi-tenant), then a recurring **plan price** that covers hosting, database and support, and optionally the **own-domain add-on** per month. The gym is always reachable at `<subdomain>.<PLATFORM_DOMAIN>`; with the add-on it can also be served from its own domain. The public price list is `GET /platform-plans/public` (`platformPlanService.listPublic`): the landing page `Pricing` section and the sign-up form (`SignupPlanFields`) both read it, so prices are edited in one place (super admin > Plans).
- **Sign-up to subscription**: the owner picks a plan, cycle, subdomain and whether to add the own domain in the sign-up form (the domain itself is generated from the gym name as `healthfit.<gymname>.com` by `ownDomainFor`, never typed in); they are stored on the `SignupRequest` (`planId`, `cycle`, `subdomain`, `customDomain`) and checked on submit (plan on sale and in the country's currency, addresses free). The super admin approves with those values prefilled (`ApproveRequestModal`), which creates the gym, its trialing subscription and, with the add-on, the pending custom domain in one transaction. The gym admin then sees plan, usage, payments and the DNS records in Settings > Plan and billing (`GET /gym-subscriptions/mine`) and can run the DNS check itself (`POST /gyms/my-domain/verify`).
- **Gym colours** (part of the own-domain add-on): `Gym.themeId` is one of the palettes in `shared/src/validation/gym-themes` (a dark and a light side each, with background, surface, panel and accent). The gym admin previews every combination and saves one in Settings > Colours (`PUT /gym-themes`, refused without the add-on). `GET /me` returns the effective `gymTheme`; the web app overrides the `--c-*` colour variables of `.app-shell` for it (`GymThemeStyle`) and the mobile app builds its colours from it (`theme/index.ts`), so the team and the members see it; the dark/light toggle stays.
- **Billing**: the first payment of a subscription is `price + add-on + setupFee` (`amountDue`); later ones are `price + add-on`. A gym that is still unpaid `SUBSCRIPTION_GRACE_DAYS` after the due date is closed (`Gym.suspendedAt`, `isActive` false) by `suspendOverdue` (button on Subscriptions, and every 6 hours in production through `jobs/suspend-overdue.ts`); paying reopens it. Limits are checked in `services/gym-subscriptions/limits.ts` wherever a member or location is added or reactivated.

## Later phases (not built yet)

Payment provider webhooks, check-out, the mobile app itself. (Subdomain and custom-domain resolution and platform billing rules are described above; automatic card charging of gym subscriptions is not built.)
