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

## Data model

`Variety → SeedlingBatch → FarmPlanting → Farm → HarvestLot → Sale → Buyer`, plus `Order`, `OrderItem`, `Payment` and `SampleRequest`. See `prisma/schema.prisma`.

## Not built yet

- Staff admin to record plantings, harvest lots and sales (today they come from the seed script or the database)
- Farmer self-registration and login
- Card payments for international buyers
- SMS notifications
