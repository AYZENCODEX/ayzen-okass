# Okass — standalone repo

Extracted from `AYZENCODEX/ayzen-monolith`: the Okass coaching product
(staff console at `/teacher/*`, the Okass admin portal at `/admin` on the
Okass host, the student portal, and the student app), its own backend
routes, its own shared packages, and its own DB migrations — with
everything the monolith's other products own left out.

**Size:** ~3.6 MB, 329 files (vs. the monolith's 100+ MB across 34
services / 54 packages / 3 apps).

## What's in here

```
artifacts/ayzen/        Okass frontend: staff console, admin portal, student
                         portal, student app — plus the handful of shared
                         UI primitives (shadcn components, auth hook, error
                         boundary, api client setup) those pages import.
artifacts/api-server/   Okass backend routes + lib (gateway/webhooks,
                         messaging, billing, payments, syllabus, presence,
                         notes, privacy, ops, finance-comms) and the
                         student portal/link/invite/app routers.
packages/coaching-core/ Okass's own shared package (zero external deps).
packages/config/        Tiny shared config package `lib/db` depends on.
lib/db/                 Drizzle schema + pool, TRIMMED to just Okass's 11
                         coaching-*.ts schema files (66 unrelated schema
                         files from other products were removed, and the
                         barrel export trimmed to match).
lib/api-client-react/   Shared typed API client/react-query wrapper.
migrations/             Only the coaching/okas-numbered migrations
                         (132-152), not the monolith's full migration set.
deploy/modules/okas/    The Okass Vercel deploy config.
```

## What was simplified (and why)

A few files in the monolith sit right on the boundary between "Okass
code" and "whole-platform infrastructure." Rather than drag the
infrastructure in — which would mean this repo quietly growing a copy of
identity/auth, the policy & RBAC engine, the multi-product OIDC system,
and the module registry — these were replaced with small, clearly-marked
stand-ins:

- **`artifacts/api-server/src/middlewares/auth.ts`** — the real one wires
  through `lib/identity-service.ts` and a full policy/RBAC/audit engine
  shared by every AYZEN product. This is a plain JWT-verify stand-in.
  Point it at the real platform auth if you deploy Okass alongside AYZEN
  again.
- **`artifacts/api-server/src/middlewares/security.ts`** — trimmed to just
  `sensitiveWriteLimiter` (the one export coaching routes use); the
  monolith's helmet/CORS/module-host-guard setup wasn't vendored.
- **`artifacts/ayzen/src/lib/subdomain-app.ts`** — the real one detects
  which of a dozen products a hostname belongs to. This repo only ever
  serves Okass, so it's a fixed stub.
- **`artifacts/ayzen/src/lib/module-oidc-login.ts`** +
  **`sylo-oidc-callback.ts`** — the "Continue with AYZEN" cross-product SSO
  button (`components/coaching/okas/sso-start.tsx`) needs the AYZEN
  platform's own OIDC provider to mean anything; standalone, it falls back
  to the password-login form.
- **`artifacts/ayzen/src/App.tsx`**, **`lib/route-config.tsx`**,
  **`artifacts/api-server/src/routes/index.ts`** — the monolith's versions
  mount every product in one file (393–662 lines each). These are
  hand-written minimal versions that mount only the Okass
  routes/routers, in the same order as the original.
- **`artifacts/ayzen/src/pages/{login,register,forgot-password,not-found}.tsx`**
  — the monolith's are the shared, multi-product auth screens. These are
  small placeholders against the same `POST /api/auth/login`; swap in
  Okass's own branded versions.

**One deliberate exception** — `lib/schema-migrations.ts` (the full,
~4,500-line migration runner) **is** included whole, even though most of
its entries belong to other products. Okass's own test suite
(`*.db-runner.mjs`, several `*.test.ts`) spins up a real Postgres test DB
by running this file, and migrations can depend on earlier ones, so a
trimmed copy would risk a DB that doesn't actually match what Okass's
schema expects. It's the one place "everything needed" won out over
"nothing unrelated."

## Setup

```bash
pnpm install
cp .env.example .env   # set APP_DATABASE_URL and OKAS_JWT_SECRET
pnpm --filter @workspace/db push   # apply the Drizzle schema
pnpm dev:api    # http://localhost:4000
pnpm dev:web    # Vite dev server
```

Run the migrations in `migrations/` against your database first if you
want the exact same schema history as production rather than a fresh
`drizzle-kit push`.
