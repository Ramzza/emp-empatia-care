# Architecture

Empatia Care is a Next.js App Router application. React renders the clinic site and booking/admin pages, TypeScript is used throughout, and Tailwind CSS provides the interface styles. API route handlers delegate to server-only modules for validation, security, email, scheduling, and SQLite access.

## Components

- `app/` contains the landing page, portal pages (`/book`, `/faq`, `/admin`, `/cancel/[id]`), root layout, and `/api/[...path]` route handler. `/admin` is not linked from public pages.
- `components/` contains small React page sections and client forms for booking, administration, and cancellation.
- `lib/server/` contains API behavior, request security, appointment rules, mail delivery, CSV hashing, and lazy SQLite initialization.
- `lib/client/` contains browser-safe API helpers; `lib/cnp.ts` hashes CNPs with Web Crypto before a booking request.
- `scripts/import-cnps.ts` reads an authorized CSV and calls the importer, which stores only hashes.
- `lib/i18n/` holds the Romanian, English, and Hungarian text: `ro/` defines the keys and `en/` and `hu/` are type-checked against it. `site`, `portal`, and `admin` cover pages; `server` covers API errors and the confirmation email and is imported only by server code. `faq` holds the built-in FAQ, imported only by server code.
- `proxy.ts` applies a per-request nonce-based CSP and common security headers. `instrumentation.ts` validates required production configuration at server startup.

Keep each source file to at most 100 non-import lines. The `PRD-006` test enforces the React/Next.js/TypeScript/Tailwind stack and this limit.

## Request and data flow

Patients enter a 13-digit CNP in the browser. `lib/cnp.ts` hashes it before `components/booking-form.tsx` submits the hash, email, clinician, time, and Turnstile token to `/api/appointments`. The API checks allow-list membership, availability, uniqueness, request origin, rate limits, the honeypot, and production Turnstile verification before reserving a pending appointment.

The confirmation email contains an opaque 256-bit appointment ID and a cancellation link. The appointment is activated only after email delivery succeeds; a delivery failure removes the pending row. Cancellation is a same-origin POST using the ID as a bearer capability.

Administrators authenticate with environment-configured credentials. A signed, HTTP-only cookie stores only a short-lived session and CSRF token; SQLite stores no accounts or sessions. Admin responses include future active appointments without CNP hashes or email addresses. `POST /api/admin/patients` (admin session, same-origin, CSRF, rate-limited) inserts one browser-computed CNP hash and returns the same response whether or not it already existed; there is no read, check, or delete endpoint for registered hashes.

The public FAQ is served by `GET /api/faq` and rendered on `/faq` at request time. `PUT /api/admin/faq` (admin session, same-origin, CSRF, rate-limited) replaces the whole list. FAQ entries are public clinic text, so `lib/server/faq-store.ts` keeps them in `faq.json` in the same directory as the SQLite database (written atomically) rather than in SQLite; built-in defaults (`lib/i18n/<locale>/faq.ts`) are shown until the first save. Each question and answer is stored as `{ "ro", "en", "hu" }` and `/faq` shows the visitor's language; a legacy single-text entry is read as the same text in every language.

SQLite contains exactly `authorized_patients` (CNP hashes only) and `appointments`. Partial unique indexes prevent concurrent active bookings for a patient or clinician/time. Legacy schemas are dropped and vacuumed during database initialization.

Doctor names, roles, IDs, the default clinician, and the clinic's address and phone numbers are deployment data: `lib/server/clinic-config.ts` reads them from the gitignored JSON file named by `CLINIC_CONFIG_PATH` (default `clinic.json`), validates them in `lib/server/clinic-validation.ts`, and caches them per process. Development falls back to the placeholder `clinic.example.json`; production refuses to start without a valid file. The home page reads the file at request time, so builds need no clinic data.

## Languages

The visitor's language lives only in the `empatia_lang` cookie; Romanian is the default and `Accept-Language` is ignored. `components/language-switcher.tsx` (each button shows an inline SVG flag from `components/flag.tsx`, since emoji flags render as letters on Windows) posts the choice to `POST /api/locale` (same-origin, handled in `lib/server/locale-api.ts`). Without JavaScript the form post is answered with a 303 back to the same-site path it came from; with JavaScript it posts JSON and calls `router.refresh()`, so client form state survives. Server components read the cookie through `lib/server/page-locale.ts` (`cookies()`), and the root layout passes the locale to `lib/client/i18n.tsx`, whose `useMessages()` serves client components. API handlers translate errors with `apiError(request, status, key)` from `lib/server/i18n.ts`, and the confirmation email is written in the booking request's language. URLs carry no language, so links in emails already sent keep working, and search engines index the Romanian pages only.

## Runtime and boundaries

`npm run dev` starts Next.js in development. `npm run build` creates the production app and `npm start` serves it. Production uses one app instance with durable local SQLite storage behind a trusted TLS-terminating reverse proxy; rate limits are per process.

Production requires an HTTPS `PUBLIC_ORIGIN`, `APP_SECRET`, administrator credentials, SMTP configuration, a valid clinic configuration file, and server-verified Cloudflare Turnstile. Do not log CNPs, CNP hashes, email addresses, appointment IDs, passwords, session cookies, Turnstile tokens, or appointment details.

For stakeholder testing, the PowerShell script `scripts/preview-tunnel.ps1` runs the `production` Docker target from `compose.tunnel.yaml` behind a Caddy password gate (`deploy/preview/Caddyfile`) published through a temporary Cloudflare Quick Tunnel; Caddy sets `X-Real-IP` from Cloudflare's `CF-Connecting-IP`, and Mailpit catches emails by default.

Run `npm test` to build, type-check, and execute the requirement-mapped tests, including an HTTP smoke test against the production Next.js server.
