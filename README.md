# PriceDrop

**Real-time e-commerce price intelligence, historical price tracking, and automated target-price alerts.**

**Live App:** [pricedropnotify.vercel.app](https://pricedropnotify.vercel.app)

PriceDrop monitors product pages across supported online retailers, records verified price ticks in PostgreSQL, visualizes historical price movement, and sends instant email and in-app alerts when a product drops or hits your target price.

---

## Key Features

- **Automated Price Extraction:** Uses Firecrawl structured scraping with Zod validation to extract live price, original/MRP price, currency, availability, and product imagery from product URLs.
- **Interactive Analytics Dashboard:**
  - **Overview:** Watchlist metrics (tracked products, recent drops, targets hit, potential savings), interactive price movement charts, and live alert feed.
  - **Catalog Management:** Search, filter by status or price movement, sort, bulk toggle alerts, and bulk delete with confirmation dialogs.
  - **Product Detail & Ledger:** Per-product price history charts (Recharts), lowest/highest/original stats, retry failed checks, and one-click CSV export.
  - **Notifications & Preferences:** In-app alert center with unread filtering, plus configurable email alerts (any drop, target price reached, minimum drop percentage, and digest frequency).
- **Scheduled Background Monitoring:** Runs every 6 hours via GitHub Actions (`GET /api/cron/check-prices`) with Bearer token authentication (`CRON_SECRET`) and database-backed `cron_locks` to prevent overlapping runs.
- **Security & Reliability:**
  - Google OAuth via Supabase SSR (`@supabase/ssr`) with Row-Level Security (RLS) on user tables.
  - SSRF-protected URL validation (`lib/security/url-validator.ts`) and per-user rate limiting (`lib/utils/rate-limit.ts`).
  - Route-level error boundaries and UI-matched loading skeletons across all dashboard views.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Radix UI, Lucide Icons, Framer Motion, GSAP |
| **Charts** | Recharts |
| **Database & Auth** | Supabase (PostgreSQL, Row-Level Security, Google OAuth) |
| **Scraping & Validation** | Firecrawl (`@mendable/firecrawl-js`), Zod |
| **Email Alerts** | Resend |
| **Scheduling & Hosting** | Vercel + GitHub Actions Cron (`0 */6 * * *`) |
| **Testing & Quality** | Vitest, ESLint, TypeScript (`tsc --noEmit`) |

---

## Project Structure

```text
├── app/
│   ├── actions.ts                    # Server Actions (track, update, bulk actions, preferences)
│   ├── api/
│   │   ├── cron/check-prices/        # Scheduled price-check endpoint (CRON_SECRET protected)
│   │   └── health/                   # Health check endpoint
│   ├── auth/callback/                # Supabase OAuth callback handler
│   ├── dashboard/                    # Authenticated workspace (overview, products, history, notifications, settings)
│   └── page.tsx                      # Public landing page
├── components/
│   ├── dashboard/                    # Dashboard shell, product cards, charts, CSV export, settings
│   ├── landing/                      # Navbar, HeroSection, ScrollStorytelling, FeaturesGrid, Footer
│   └── ui/                           # Reusable UI primitives (Button, Dialog, Input, Badge, Skeleton)
├── lib/
│   ├── email.ts                      # Resend HTML email template & sender
│   ├── firecrawl.ts                  # Structured product scraping
│   ├── security/                     # SSRF URL validator + unit tests
│   ├── services/                     # Products, alerts, and price-monitor business logic
│   └── utils/                        # Price formatting/deltas, rate limiter, user profile helpers
├── supabase/migrations/              # PostgreSQL schema & RLS policies
└── .github/workflows/                # Automated 6-hour price-check workflow
```

---

## Database Schema

Defined in [`supabase/migrations/20261201000001_pricedrop_v2_schema.sql`](supabase/migrations/20261201000001_pricedrop_v2_schema.sql):

- `products` — Tracked URLs, current/previous/original/lowest/highest prices, target price, tracking status, and alert toggles.
- `price_history` — Time-series ledger of verified price ticks per product.
- `notifications` — Recorded price-drop and target-reached alerts with read state.
- `notification_preferences` — Per-user email toggle, minimum drop percentage, and digest frequency.
- `price_check_logs` — Execution audit trail for scheduled and manual price checks.
- `cron_locks` — Distributed lock table preventing concurrent cron executions.

---

## Getting Started

### 1. Prerequisites

- Node.js 20+ and npm
- A [Supabase](https://supabase.com) project with Google OAuth enabled
- A [Firecrawl](https://firecrawl.dev) API key
- A [Resend](https://resend.com) API key and verified sender address

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_or_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Firecrawl
FIRECRAWL_API_KEY=your_firecrawl_api_key

# Resend
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=PriceDrop <alerts@yourdomain.com>

# App & Cron
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CRON_SECRET=your_random_cron_secret
```

### 4. Apply Database Migrations

Run the SQL migration in [`supabase/migrations/20261201000001_pricedrop_v2_schema.sql`](supabase/migrations/20261201000001_pricedrop_v2_schema.sql) against your Supabase Postgres database (via the Supabase SQL Editor or `supabase db push`).

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Automated Price Checks (GitHub Actions)

Scheduled checks are handled by [`.github/workflows/check-prices.yml`](.github/workflows/check-prices.yml), which runs every 6 hours (`0 */6 * * *`) and supports manual runs via `workflow_dispatch`.

Add the following secrets in your GitHub repository (**Settings → Secrets and variables → Actions**):

| Secret | Description |
| --- | --- |
| `APP_URL` | Deployed base URL (e.g. `https://pricedropnotify.vercel.app`) |
| `CRON_SECRET` | Must match `CRON_SECRET` in your Vercel environment variables |

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint across the project |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit tests |
