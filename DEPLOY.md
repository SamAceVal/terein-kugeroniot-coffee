# Putting the site online

The site needs three things: somewhere to run Node.js, a PostgreSQL database, and a few settings (environment variables).

## Settings

| Variable | What to put |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string from your host |
| `SITE_URL` | The public address, e.g. `https://tereinkugeroniot.co.ke` (no trailing slash) |
| `ADMIN_PASSWORD` | Staff password for `/admin`, 12+ characters |
| `SESSION_SECRET` | Random text, 32+ characters (`openssl rand -hex 32`) |
| `MPESA_ENV` | `sandbox` while testing, `production` once your paybill is approved |
| `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE` | From the Safaricom Daraja portal. Leave the key empty to keep checkout in demo mode |
| `MPESA_CALLBACK_TOKEN` | Random text; Safaricom's payment confirmations must carry it |

## Build and start

- Build command: `npm run build:deploy`. It applies database migrations, adds the five seedling varieties if they're missing (it never deletes data) and builds the site.
- Start command: `npm start` (listens on `$PORT`).
- Health check path: `/api/health`.

Never run `npm run db:seed` against the live database: it wipes everything and loads fictional sample data. It refuses to run when `NODE_ENV=production`.

## Railway

1. Sign in at railway.com with GitHub and create a project from the `terein-kugeroniot-coffee` repository.
2. Add a PostgreSQL database to the project.
3. In the web service's variables, set `DATABASE_URL` to `${{Postgres.DATABASE_URL}}` and add the other settings above.
4. In the service settings, set the build command to `npm run build:deploy`, the start command to `npm start` and the health check path to `/api/health`.
5. Under Networking, generate a public domain (or add your own) and put it in `SITE_URL`.

## Vercel + Neon

Vercel's free Hobby plan is for personal, non-commercial use, so a shop needs the Pro plan.

1. Sign in at vercel.com with GitHub, choose **Add New → Project** and import `terein-kugeroniot-coffee`.
2. Before deploying, open **Build and Output Settings** and set the build command to `npm run build:deploy`.
3. Add the settings above under **Environment Variables**, except `DATABASE_URL`. `SITE_URL` can wait until you have a domain: the site falls back to Vercel's production address.
4. Deploy. The first build fails because there is no database yet. That's expected.
5. In the project, open **Storage → Create Database → Neon**, pick a region near Kenya (Frankfurt or Europe), and connect it to the project. This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` automatically.
6. Under **Deployments**, redeploy the latest one. Migrations run during the build.
7. Optional: add your own domain under **Settings → Domains** and set `SITE_URL` to it.

## Your own server

Install Node.js 22+ and PostgreSQL 16+, clone the repository, create `.env` from `.env.example`, then run `npm ci && npm run build:deploy && npm start` behind a reverse proxy (nginx or Caddy) with HTTPS.

## After the first deploy

1. Sign in at `/admin/login` and add your first seedling batches, so the shop has something to sell.
2. Register farms as farmers buy seedlings, and record harvests and sales as they happen.
3. When Safaricom approves your paybill, add the Daraja keys and switch `MPESA_ENV` to `production`.
