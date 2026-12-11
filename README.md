# Amazing Studios

Website for **Amazing Studios** — a Ghanaian web design and software studio.

Next.js 16 (App Router) · PostgreSQL via Drizzle ORM · Tailwind CSS

---

## What you get

| Area | Details |
| --- | --- |
| Public site | Hero, stats, solutions, services, portfolio, industries, process, pricing, mobile money payments, contact form |
| Admin dashboard | `/admin` — enquiries with status tracking, plus `/admin/settings` to edit site content and portfolio without code |
| Contact form | Validated, rate limited, CSRF protected, honeypot, saved to PostgreSQL |
| Security | Peppered scrypt passwords, expiring signed sessions, AES-256-GCM encryption of personal data, CSP headers, no secrets in the client bundle |

---

## Requirements

- Node.js 22+
- PostgreSQL 14+
- Docker + Docker Compose *(only if you deploy with the included compose file)*

---

## Local development

```bash
cp .env.example .env      # then edit DATABASE_URL
npm ci
npm run db:push           # create the tables
npm run dev               # http://localhost:3000
```

---

## Hosting

The app is a **Node server** (it has API routes and reads a database), so it
needs a Node host — not a static file host.

### Option A — VPS with Docker (recommended)

Full control, persistent disk for your secrets, cheapest long term.

```bash
git clone <your-repo> amazing-studios && cd amazing-studios
cp .env.example .env
# Fill in NEXT_PUBLIC_SITE_URL, ADMIN_PASSWORD_HASH, ADMIN_PEPPER,
# DATA_ENCRYPTION_KEY  (generate them with: npm run hash:admin -- "password")
docker compose up -d --build
docker compose exec web npx drizzle-kit push    # create tables once
```

Good choices: **Hetzner, DigitalOcean, Vultr, Contabo**. A $4–8/month VPS
handles this easily. Point your domain's A record at the server, then put
Caddy or Nginx in front for HTTPS.

### Option B — Managed platforms

**Railway, Render, Fly.io** — connect the repo, set the environment variables,
and they build the Dockerfile for you. Add a managed PostgreSQL plugin and set
`DATABASE_URL` to its connection string. Simplest option if you do not want to
manage a server.

> **Important:** on platforms with ephemeral disks, you **must** set
> `ADMIN_PASSWORD_HASH`, `ADMIN_PEPPER` and `DATA_ENCRYPTION_KEY` as
> environment variables. If the app falls back to its generated files, a new
> container gets new secrets and your password stops working.

### Option C — Vercel

Works, but with caveats: serverless functions have no persistent disk, so all
three secrets above must be environment variables. Connect an external
PostgreSQL database (Neon, Supabase, RDS) for `DATABASE_URL`. The in-memory
rate limiter resets on every cold start.

---

## Pre-deployment checklist

1. **Generate secrets** — `npm run hash:admin -- "a strong password"`
2. **Back up `ADMIN_PEPPER` and `DATA_ENCRYPTION_KEY`** somewhere safe.
   Losing them means the admin password cannot be verified and encrypted
   enquiries cannot be read.
3. **Set `NEXT_PUBLIC_SITE_URL`** to your real domain, or canonical tags,
   the sitemap and social previews will point at the wrong address.
4. **Run `npm run db:push`** once after the first deploy.
5. **Never commit** `.env`, `.admin-secret`, `.pepper` or `.data-key`.
   They are git-ignored and excluded from the Docker image.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:push` | Apply the Drizzle schema to the database |
| `npm run db:studio` | Browse the database |
| `npm run hash:admin -- "password"` | Generate `ADMIN_PASSWORD_HASH` and `ADMIN_PEPPER` |

---

## Admin access

- Dashboard: `/admin`
- Site settings and portfolio: `/admin/settings`
- Sign out button in the header of both pages
