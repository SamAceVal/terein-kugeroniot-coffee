# Free client demo

A free, clearly labelled demo of the full site for the client to review before launch.
It uses sample farms, batches and buyers, and takes no real money.

## What demo mode does

Set `DEMO_MODE=yes` and build with `npm run build:demo`:

- A yellow banner on every page says it is a demo with sample data and no real payments.
- M-Pesa always runs in practice mode. No phone is charged, even if M-Pesa keys are set.
- Search engines are told not to list the site.
- **Every deploy resets the database to the sample data.** Orders, reviews and edits made
  during the demo are wiped on the next deploy. Never point a demo at the live database.

## Free hosting: Vercel Pro trial + Neon free

Vercel's free Hobby plan is for non-commercial use only, so use the **14-day Pro trial**
for a client demo. It is free and needs no card. Start it close to the client meeting.

1. Sign in at vercel.com and choose **Add New → Project**, then import this GitHub repository.
   When asked for a plan, start the **Pro trial**.
2. In the project, open **Storage → Create Database → Neon (Postgres)** and pick the **Free** plan.
   Connect it to the project. This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for you.
3. In **Settings → Environment Variables** add:
   - `DEMO_MODE` = `yes`
   - `ADMIN_PASSWORD` = a password to give the client for the staff area (12+ characters)
   - `SESSION_SECRET` = a long random string (`openssl rand -hex 32`)
   - Leave all `MPESA_*` variables out.
4. In **Settings → Build and Deployment**, set the build command to `npm run build:demo`.
5. Deploy. Send the client the `.vercel.app` link and the staff password.

Check the trial's end date in the Vercel dashboard. Nothing is charged unless a card is added.

## Going live after the client pays

1. Create a fresh Neon database for production (do not reuse the demo one).
2. Remove `DEMO_MODE`, set the build command back to `npm run build:deploy`, and follow `DEPLOY.md`.
3. Upgrade to Vercel Pro (Hobby does not allow commercial sites).
