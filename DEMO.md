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

## Run it on your own Windows computer

No hosting needed. The site runs on your computer at http://localhost:3000, using a free online database.

**Once, before the first demo**

1. **Install Node.js.** Go to https://nodejs.org, download the **LTS** version for Windows and install it with the default options.
2. **Get a free database.** Sign up at https://neon.tech (Free plan, no card). Create a project with any name and the region closest to you. On the project dashboard click **Connect** and copy the connection string. It starts with `postgresql://`.
3. **Download the code.** On the GitHub page of this repository click the green **Code** button, then **Download ZIP**. Right-click the downloaded file, choose **Extract All**, and open the extracted folder.

**Start the demo**

4. Double-click **`start-demo.cmd`**. If Windows shows "Windows protected your PC", click **More info**, then **Run anyway**.
5. The first time, it asks for the database. Right-click in the black window to paste the connection string, then press Enter.
6. Wait. The first start installs packages and builds the site, which takes about 3 to 5 minutes. Your browser then opens http://localhost:3000.
7. The staff area is at http://localhost:3000/admin. The password is `demo-staff-2026` (it is in the `.env` file in the folder).

Leave the black window open during the demo. Close it to stop the site.

**Every start resets the demo** to the sample data, so each client sees it fresh. Later starts take under a minute.
To use a different database, delete the `.env` file and start again. After downloading newer code, run `npm run demo -- --rebuild` once.

On a Mac or Linux, run `npm run demo` in the folder instead of double-clicking.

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
