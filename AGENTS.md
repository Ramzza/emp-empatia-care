# AGENTS.md

## Project context
Empatia Care is a privacy-minimizing clinic booking portal built with React, Next.js App Router, TypeScript, and Tailwind CSS. `app/` contains pages and API routes, `components/` contains the React UI, `lib/server/` owns server behavior, and `scripts/import-cnps.ts` imports authorized CNP hashes. See [ARCHITECTURE.md](ARCHITECTURE.md) and [PRD.md](PRD.md).

## Conventions
- Use Node.js 22.13+ and strict TypeScript. Use Next.js App Router route handlers and React components; style with Tailwind CSS.
- Keep user-visible routes under `app/`, reusable UI under `components/`, and server-only behavior under `lib/server/`.
- Keep each source file to at most 100 non-import lines. Add shadcn/ui only when needed.
- Keep SQLite limited to appointments and the CNP-hash allow-list; administrator credentials come from environment configuration. Public FAQ content lives in `faq.json` beside the database.
- User-visible text lives in `lib/i18n/` (Romanian is the default; English and Hungarian are required too): add each new string to `ro/`, `en/`, and `hu/`, and return API errors with `apiError(request, status, key)`.
- Doctor names and clinic contact details come from the gitignored `clinic.json` (`CLINIC_CONFIG_PATH`); never hardcode them in source, tests, or docs, and keep `clinic.example.json` fictional.

## Scripts
- `npm run build` builds the Next.js application.
- `npm test` builds Next.js, type-checks TypeScript, and runs the Node.js tests.
- `npm run dev` starts the local development server.
- `npm start` runs the compiled Next.js server; build first.
- `scripts/preview-tunnel.ps1 up|status|down|reset` runs a password-protected stakeholder preview through a Cloudflare Quick Tunnel (needs Docker; keep it compatible with Windows PowerShell 5.1 and PowerShell 7).

## Constraints
- Treat `PRD.md` as the requirements source of truth; map behavior changes to executable tests by requirement ID.
- Patients do not create accounts. Booking requires a clinic-approved CNP hash; the only patient data persisted is appointments and CNP hashes. Production booking requires server-side Turnstile verification and persistent local SQLite storage for a single app instance.
- Do not commit secrets or patient data, or log CNPs, CNP hashes, email addresses, appointment IDs, passwords, session cookies, Turnstile tokens, or appointment details; do not add clinical notes to appointment forms.
- Edit TypeScript sources rather than generated `dist/` or `public/build/` output.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
