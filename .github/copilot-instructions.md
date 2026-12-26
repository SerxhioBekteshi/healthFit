# Copilot Instructions

Design and domain rules are in `ARCHITECTURE.md`; per-folder rules are in `.github/instructions/{backend,frontend,shared,mobile}.instructions.md`; templates are in `.github/skills/SKILLS.md`. Read the matching file before editing.

## Coding rules

- TypeScript strict, no `any`. Functional React components with hooks, named exports, `@/` imports, files under 300 lines.
- Not a Next.js app: never add `next/*`, `'use client'`, Route Handlers or `src/app`.
- Domain-first: one kebab-case plural name per domain in every layer, one domain per file, no flat files.
- Business logic and DB access only in `backend/src/services/<domain>/`; routes stay thin (`withTenant`/`withPlatform`, `parseBody`/`parseQuery`, `ok`).
- `gymId` and role come from the session, never from client input; services use the tenant-scoped `ctx.db`.
- Zod schemas and types live in `shared/` and are never redefined elsewhere.
- Frontend data flow: hook (`hooks/<domain>`) -> fetcher (`services/<domain>`) -> `/api/v1`. Use the shared primitives in `components/ui/` (`Drawer`, `Modal`, `Table`, `FilterBar`, `LoadMore`); never `window.confirm` or a per-domain table or drawer.
- Every `useMutation` sets `meta: { success: '...' }` (errors toast automatically); no duplicate success banners.
- Long lists are cursor-paged (`{ <items>, nextCursor }`) and loaded with `useInfiniteQuery` + `LoadMore`.
- Any new or changed endpoint updates `mobile/API_CONTRACT.md`.
- Every user-facing text in the signed-in app and login uses `t('English text')` from `@/i18n` and is added to the `sq`, `it`, `de`, `el` dictionaries (`npm run i18n:check` must pass); the landing page stays English only.
- Keep changes small and focused; comment only what the code cannot say.
- Never send real emails: the app must not email anyone (verification codes, invites) while developing or testing, and no command, script or request you run may trigger a real send (use only the dev code `111111`). Real sending stays off unless `MAIL_ENABLED=true` in `backend/.env`; do not enable it, add mail-sending code paths that bypass `sendMail`, or hit sign-up/invite endpoints with real-looking addresses.
- Before finishing: `npm run type-check` and `npm run lint` from the repo root.
