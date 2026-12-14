# Terein Kugeroniot Coffee

Online shop for certified coffee seedlings, with traceability from each seedling batch to the farm it is planted on, the harvest lots that farm produces, and the local or export buyers of those beans.

## What's in it

| Page | What it does |
| --- | --- |
| `/` | Seedling catalogue (Batian, Ruiru 11, SL28, SL34, K7) with trait filters and add to cart |
| `/cart` | Checkout with M-Pesa STK push, bank transfer or pay on collection; links seedlings to a farm |
| `/orders/[ref]` | Order status, payment state and the batch tags on the seedlings |
| `/farms` | Registered farms with their seedling batches and harvest lots |
| `/trace`, `/trace/[code]` | Trace any `BAT-`, `FRM-` or `LOT-` code: batch → farm → harvest lot → buyer, with a printable QR tag |
| `/buyers`, `/buyers/[code]` | Green coffee lots for local and export buyers, with sample / reservation requests |
| `/feedback` | Reviews from farmers, seedling customers and coffee buyers, with a form to submit one (optionally tied to a batch, farm or lot code) |
| `/stories`, `/stories/[slug]` | Articles and guides with reader comments |
| `/admin` | Staff area (password): orders, seedling batches, farms and plantings, harvest lots, sales, feedback moderation and articles |
| `/api/qr/[code]` | SVG QR code that opens the trace page for that code |
| `/api/mpesa/callback` | Receives Safaricom's STK push result and marks the order paid or failed |

## Stack

Next.js 16 (App Router, Cache Components, Server Actions) · PostgreSQL with Prisma 7 · M-Pesa Daraja API · `qrcode` for tags · Zod for input validation.

## Run it locally

```bash
cp .env.example .env          # set DATABASE_URL
npm install                   # also generates the Prisma client
npm run db:migrate            # create tables
npm run db:seed               # load sample data (fictional farms, lots and buyers)
npm run dev
```

## M-Pesa

Leave `MPESA_CONSUMER_KEY` empty and checkout runs in **demo mode**: orders are saved but no payment prompt is sent.

To take payments, create an app on the Safaricom Daraja portal and set `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `SITE_URL` (must be public HTTPS so Safaricom can reach the callback) and a random `MPESA_CALLBACK_TOKEN`. Use `MPESA_ENV=sandbox` until the paybill is approved for production.

## Staff admin

Set `ADMIN_PASSWORD` (12+ characters) and `SESSION_SECRET` (32+ characters), then sign in at `/admin/login`.

- **Orders**: mark paid, ready, delivered or cancelled. Cancelling puts seedlings back in stock. Marking an order delivered records its seedlings as planted on the linked farm, which is what connects a batch to a farm in the trace.
- **Seedling batches, farms and plantings, harvest lots, sales**: record each step of the chain. Codes (`BAT-`, `FRM-`, `LOT-`) are generated automatically. A lot can only include batches planted on its farm, and a sale can't exceed what's left in the lot.
- **Feedback**: reviews and article comments stay hidden until approved. Approved reviews can be featured on the home page, and staff can post a public reply.
- **Articles**: write, publish, edit or delete. Plain text, with a blank line between paragraphs.

## Data model

`Variety → SeedlingBatch → FarmPlanting → Farm → HarvestLot → Sale → Buyer`, plus `Order`, `OrderItem`, `Payment`, `SampleRequest`, `Review`, `Article` and `ArticleComment`. See `prisma/schema.prisma`.

## Not built yet

- Individual staff accounts (today there is one shared staff password)
- Rate limiting on public forms (they have a honeypot field only)
- Farmer self-registration and login
- Card payments for international buyers
- SMS notifications
