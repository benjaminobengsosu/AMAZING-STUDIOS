# Hosting Amazing Studios

The site is a Next.js app with a PostgreSQL database. You need two things:
a place to run the app, and a PostgreSQL database. Pick one option below.

---

## Option A (recommended, free): Vercel + Neon

Best for Next.js, free tier is generous, takes about 15 minutes.

### 1. Create the database (Neon, free)

1. Go to https://neon.tech and sign up with your Gmail.
2. Click **Create project**. Name it `amazing-studios`. Keep defaults.
3. When it finishes, copy the **connection string**. It looks like:
   `postgresql://neondb_owner:password@ep-xxxxx.us-east-2.aws.neon.tech/neondb?sslmode=require`
4. Save it somewhere safe. This is your `DATABASE_URL`.

### 2. Push the database tables

On your computer, in the project folder, run:

```bash
npm install
npx drizzle-kit push
```

When prompted, paste the Neon connection string as `DATABASE_URL`.

### 3. Deploy the app (Vercel, free)

1. Go to https://vercel.com and sign up with GitHub (or import a zip of the project).
2. Click **Add New Project**, import this project folder.
3. Before deploying, add these **Environment Variables** (Project Settings → Environment Variables):

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | your Neon connection string |
   | `ADMIN_PASSWORD` | a strong password, 12+ characters |
   | `ADMIN_EMAIL` | benjaminobengsosu@gmail.com |
   | `ADMIN_PEPPER` | any long random text (32+ characters) |
   | `VAULT_ENCRYPTION_KEY` | 64 random hex characters |
   | `NEXT_PUBLIC_SITE_URL` | https://your-app.vercel.app |

   Generate random values with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

4. Click **Deploy**. Your site goes live at `https://your-app.vercel.app`.

### 4. Connect your own domain (optional, ~GH₵150/year)

1. Buy a domain at Namecheap or Hostinger (e.g. `amazingstudios.com.gh` or `amazingstudios.com`).
2. In Vercel: Project Settings → Domains → Add your domain.
3. Vercel gives you DNS records. Add them at your domain registrar (usually 2 CNAME/A records).
4. Wait 10–60 minutes for it to connect. HTTPS is automatic.

### 5. First sign-in

Go to `https://your-app.vercel.app/admin` and sign in with your
`ADMIN_EMAIL` and `ADMIN_PASSWORD`. The first sign-in creates your admin
account automatically. After that, change the password from the dashboard
if you want.

---

## Option B (all-in-one): Render

1. Sign up at https://render.com.
2. **New → Web Service** → connect this project. Render auto-detects Next.js.
3. **New → PostgreSQL** → create a free database, copy its connection string.
4. Add the same environment variables as above to the web service.
5. Deploy. Free web services sleep after inactivity (slow first load), so
   Option A is better for a business site.

---

## Option C (cheapest long-term): VPS + Docker

A small VPS (Hetzner ~$4/month, DigitalOcean ~$6/month) runs the included
`Dockerfile`. You also need PostgreSQL on the same server (one extra Docker
container). This option needs basic Linux knowledge.

```bash
# On the server
git clone <your-repo> amazing-studios && cd amazing-studios
cp .env.example .env        # fill in real values
docker build -t amazing-studios .
docker run -d --restart unless-stopped -p 3000:3000 --env-file .env amazing-studios
```

Put Nginx or Caddy in front for HTTPS (Caddy does it automatically).

---

## Environment variables checklist

These must be set on the hosting platform (never commit real values):

- `DATABASE_URL` — PostgreSQL connection string
- `ADMIN_PASSWORD` — admin login password (12+ characters)
- `ADMIN_EMAIL` — admin account email
- `ADMIN_PEPPER` — long random secret for password hashing
- `VAULT_ENCRYPTION_KEY` — 64 hex characters for API key encryption
- `NEXT_PUBLIC_SITE_URL` — your live domain
- `RESEND_API_KEY` — optional, enables email notifications (resend.com)

## After going live

1. Sign in to `/admin` and confirm your details in **Site Settings**.
2. Add your Resend key in **API Key Vault** to enable email alerts.
3. Test the contact form — you should get an email at benjaminobengsosu@gmail.com.
4. Replace the 3 sample portfolio projects with your real client work.
5. Rotate the admin password from the dashboard.
