# Empatia Care

A privacy-minimizing clinic website and booking portal for Empatia Medical Centre in Târgu Mureș. It uses React, the Next.js App Router, TypeScript, and Tailwind CSS. See [PRD.md](PRD.md) for product requirements and test mappings, and [ARCHITECTURE.md](ARCHITECTURE.md) for the system design.

## Booking and data

- Patients book without creating an account using a clinic-approved CNP, email, clinician, and available appointment slot.
- The browser hashes the CNP with SHA-256 before sending it to the API. Raw CNPs are not sent or persisted.
- SQLite stores only CNP hashes in `authorized_patients` and booking data in `appointments`; email is used only for confirmation and cancellation delivery.
- Confirmation is required before a booking becomes active. The email contains an opaque appointment ID and cancellation link.
- Clinic administrators sign in with environment-configured credentials and can view future active appointments and register individual CNPs. Registration is write-only: the browser hashes the CNP, and no endpoint lists or checks registered hashes.
- Administrators edit the public health FAQ at `/faq` from the admin page, writing each question and answer in Romanian, English, and Hungarian; visitors see the language they chose. FAQ text is stored in `faq.json` next to the SQLite database; until the first save, built-in default questions are shown, which the clinic's doctors should review.
- Appointment slots are 30 minutes, weekdays from 09:00 to 17:00 Europe/Bucharest time. A CNP can have one active booking.

**SHA-256 is pseudonymization, not anonymization.** CNPs have a constrained format and hashes may be vulnerable to guessing. Protect the SQLite file and backups, restrict access to the source CSV, and do not commit patient data.

## Run locally

Requires Node.js 22.13 or newer.

```sh
npm install
cp .env.example .env
npm run dev
```

Doctor names, the default clinician, and the clinic's address and phone numbers live in `clinic.json`, which is gitignored. Without it, development shows the placeholders from `clinic.example.json`; copy that file to `clinic.json` and fill in the real details. Set `CLINIC_CONFIG_PATH` to keep the file elsewhere. A doctor's `role` may be one text or translations such as `{ "ro": "Medic de familie", "en": "Family doctor", "hu": "Háziorvos" }`; a missing `en` or `hu` falls back to `ro`. Doctor IDs may use `a-z`, `0-9`, and `-`; if you change or remove an ID that still has future appointments, the admin schedule lists them as "Medic necunoscut", so keep IDs stable.

Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` and configure SMTP using `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_FROM`. For local development, a local SMTP sink such as Mailpit can be used.

Open `http://localhost:3000`. Patients can book from **Programare**. The admin page is not linked from the site; clinic staff open `http://localhost:3000/admin` directly.

Prepare a CSV with a `cnp` column containing one 13-digit CNP per row, then import it:

```sh
npm run import-cnps -- ./clinic-cnp-list.csv
```

The importer hashes source values in memory and writes only hashes to SQLite. It reports counts without printing values and can be run again safely. Keep the source CSV outside the repository. To add a single patient, sign in as administrator and use **Înregistrează un CNP**.

## Run with Docker

Requires Docker with Compose v2. This starts the development server and a Mailpit SMTP sink:

```sh
docker compose up --build
```

- App: `http://localhost:3000` (admin login `admin` / `local-admin-password` unless `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set in your shell or `.env`).
- Confirmation emails: `http://localhost:8025`.
- SQLite and the FAQ file live in the `app-data` volume and survive restarts; `docker compose down -v` deletes it.
- Set `APP_PORT` to use a host port other than 3000.
- A `clinic.json` in the project folder is copied into the image; without it, the placeholder clinic details are shown.

Booking requires an approved CNP. Import a CSV from outside the repository by mounting it read-only:

```sh
docker compose run --rm --no-deps -v "/path/to/cnp-list.csv:/import/cnps.csv:ro" app npm run import-cnps -- /import/cnps.csv
```

This setup is for local trials only. It runs in development mode, which skips Turnstile verification, and its ports bind to `127.0.0.1`.

## Share a preview with stakeholders

To let others try the portal for a limited time, run the production build behind a shared password and publish it through a temporary [Cloudflare Quick Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/). It needs no Cloudflare account or open ports, and it runs only while your machine does. Requires Docker with Compose v2 (on Windows, Docker Desktop) and PowerShell: the Windows PowerShell built into Windows, or PowerShell 7 on any system.

From the project folder in PowerShell:

```powershell
Copy-Item clinic.example.json clinic.json   # once; fill in the real details
powershell -ExecutionPolicy Bypass -File .\scripts\preview-tunnel.ps1 up       # prints the https://….trycloudflare.com URL and the shared login
powershell -ExecutionPolicy Bypass -File .\scripts\preview-tunnel.ps1 status   # shows them again
powershell -ExecutionPolicy Bypass -File .\scripts\preview-tunnel.ps1 down     # stops the preview and keeps its data
powershell -ExecutionPolicy Bypass -File .\scripts\preview-tunnel.ps1 reset    # stops it and deletes its appointments and CNP hashes
```

`-ExecutionPolicy Bypass` applies only to that one run; Windows blocks unsigned scripts by default. With PowerShell 7, use `pwsh` instead of `powershell`.

- **Access:** send stakeholders the URL and the shared login (user `preview` and a generated password). Every request needs it. The admin page is at `/admin`; its credentials are in `.env.tunnel`.
- **Test patients:** sign in at `/admin` and register made-up CNPs. Use only fictional CNPs and email addresses that testers agree to share.
- **Emails:** confirmation emails are caught by Mailpit at `http://localhost:8025`; forward cancellation links by hand if needed. To deliver real emails, add `MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_FROM` for a dedicated sender account to `.env.tunnel` and run `up` again.
- **Secrets:** `.env.tunnel` (gitignored, and readable only by your user account) holds the generated app secret and passwords and is reused on every start. Delete it to generate new ones.
- **The URL changes** whenever the tunnel container restarts; run `up` again and share the new URL. Edits to `clinic.json` also take effect after `up`.
- **Limits:** the preview uses Cloudflare's always-pass Turnstile test keys, because a real widget cannot be registered for a changing hostname. The password gate replaces that bot protection. Quick Tunnels are meant for testing and have no uptime guarantee.

## Production

Set `NODE_ENV=production`, a unique `APP_SECRET` of at least 32 random bytes, an HTTPS `PUBLIC_ORIGIN`, valid administrator credentials, all SMTP settings, and Cloudflare `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, and `TURNSTILE_EXPECTED_HOSTNAME`. Provide a valid `clinic.json` (or set `CLINIC_CONFIG_PATH`); the server refuses to start without one. Set `DATABASE_PATH` to a persistent private location; `faq.json` is written to the same directory.

SQLite is intended for one app instance with durable local storage, not horizontally scaled replicas. Configure edge-level rate limits at the trusted reverse proxy. Rate limits identify clients by `X-Real-IP`, so the reverse proxy must always overwrite that header with the real client IP; otherwise clients can forge it. The first startup against an old database schema, including the former fixed doctor-ID schema, removes its appointments and CNP hashes.

## Security and tests

Booking and cancellation writes require same-origin checks; admin writes also require CSRF. Booking is rate-limited, honeypot-protected, and verifies Turnstile on the server in production. A nonce-based CSP prevents framing. Do not add patient names, contact details, CNPs, symptoms, or clinical notes to appointments or logs.

Each source file is limited to 100 non-import lines. `npm test` builds the Next.js app, runs TypeScript checks, and executes the PRD-mapped API and Next.js server tests.
