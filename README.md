# trading

# PSX Copilot — PSX research, not advice

An analyst in your pocket for the Pakistan Stock Exchange: type a ticker, get the full 6-stage research verdict — forensics, valuation, tape, corporate actions — in plain language, with a score and the exact reasons. Then, later, a bot that trades the same rules for you.

Built on the 12-phase PSX equity research / trading system learned from Mehwish NDU Botim's audio lessons (via Google AI Studio) and the 6-tab CSV operating system Zain pasted on 1 Dec 2026. See `src/data/` — all system data lives there as TypeScript, derived from those sources.

**Research, not advice.** PSX Copilot is a research and education tool. It is not a licensed investment adviser, not a recommendation, and no returns are guaranteed. Scores are this app's own derivation from the system's checks — not figures from the lessons and not live prices.

## What is in the app

- **Ticker analyser** — all 30 system tickers (15 blue chips + 15 penny vault), each with verdict, app-derived 0–100 score, thesis, risks, kill-switch audit and the full 6-stage breakdown.
- **Tape tool** — real NCCPL UIN settlement data for 13 Nov–2 Dec 2026 (14 trading days: market totals, per-stock UIN % series with MA4/MA3, KseAlert 2 Dec UIN % for 9 tickers, NDM off-market flags, daily + cumulative FIPI/LIPI), with the correction that high UIN % alone is NOT a buy and the debt-column warning for FIPI/LIPI tables.
- **Daily Digest (2 Dec 2026)** — KSE-100 technical view (AKD Technical Daily 02-12-26: close 177,581, RSI 61.54, support/resistance, IMF Board meeting 11 Dec catalyst), market tape summary, real FIPI/LIPI flows, tape movers, corporate-action watch items (ASC sell-on-strength, ANL court deadline, TELE right issue, PIBTL block).
- **Portfolio tracker** — in-session holdings, core 60–70% / satellite 30–40% band check, ADTV one-session exit check, dividend reinvestment log, zero-leverage guardrail. When you are logged in with your email, holdings are saved to your Supabase account and loaded again next time.
- **Your profile** — your email, name, member-since date, last sign-in and total sign-ins, plus recent sign-in history, all from your Supabase profile (created on sign-up, updated on every sign-in).
- **Paper trading** — PKR 1M virtual cash, signal scanner, rule engine (buy only Quadrant-1 tape — price up + UIN MA4 ≥ 65% — + passed kill-switch + valuation; sell Quadrant-2/3). Simulation only, no broker connection.
- **Playbooks & ratios** — sector-correct valuation, corporate actions, customer-advances (float) check, KMI-30 Shariah screen, 13-ratio glossary.
- **Roadmap** — analyser first, bot phase 2 via a partner API (no public retail broker API exists).

## Live data — what is live, what is a snapshot

There is **no official public PSX API**. PSX states market-data reuse needs a licence (`marketdatarequest@psx.com.pk`).

| Figure | Status | Source |
|---|---|---|
| Stock quotes & KSE-100 / KSE-30 / KMI-30 indices | **Live, but delayed** — published after the 15:30 PKT close, not real-time ticks | PSX Lens (`api.psxlens.com`), source data PSX. Free, no key needed (120 req/min; a free key raises it to 600). Verified by fetching `/v1/quotes/OGDC`, `/v1/quotes/PIBTL` and `/v1/indices` on 1 Dec 2026. |
| NCCPL UIN settlement % | **Snapshot — 13 Nov–2 Dec 2026 (14 trading days)**, labelled with its date; 3–4 day moving average (MA4) per stock | NCCPL daily files (via BMA Research). Published ~5 PM daily, not real-time. 30 Nov totals corrected: 660.9M shares / PKR 43.06B / 59.8% settled by volume. |
| FIPI / LIPI flows | **Snapshot — daily FIPI 13 Nov–2 Dec 2026 (BMA tables) + cumulative FinHisaab/NCCPL, 2 Dec 2026** (WTD −$4.11M, MTD −$0.08M, FYTD −$72.80M) | BMA Research tables + FinHisaab/NCCPL; KseAlert 2 Dec +$461,436. Equity column only — the Debt column creates phantom flows. |
| Real-time ticks | **Not available without a key** | pyPSX offers live ticks/WebSocket, but only with a free API key (signup at markets.pypsx.com). See "Upgrading to real-time" below. |

Every live number in the UI shows its timestamp and source. If the live fetch fails, the UI falls back to the labelled Dec 2026 snapshot — it never invents a price.

### How the live layer works

- Server route `GET /api/live?symbols=OGDC,LUCK` (`src/app/api/live/route.ts`) fetches PSX Lens server-side, caches upstream responses for 60 s (`LIVE_CACHE_SECONDS`), and returns each quote with its exchange timestamp, source and `delayed: true`.
- The client fetches `/api/live` once on load and shows the KSE-100 banner with as-of time; each analyser page shows that ticker's delayed quote, or a clear "unavailable — last known snapshot" message.
- The paper-trading scanner uses the delayed quote's day change as price direction for the tape quadrant. If the quote is unavailable, buys are **blocked** rather than guessed.

### Upgrading to real-time (not wired — needs a key)

1. Sign up at [markets.pypsx.com](https://markets.pypsx.com) and generate a free paper key (`PK_…`).
2. Set `PYPSX_API_KEY_ID` and `PYPSX_API_SECRET_KEY` in Vercel env vars.
3. Point the live layer at the pyPSX REST/WebSocket feed (docs: [docs.pypsx.com](https://docs.pypsx.com)) — the `src/lib/live.ts` module is the single place to swap the provider.
4. For commercial use, get a PSX market-data licence first (`marketdatarequest@psx.com.pk`).

## Log in — email, open to anyone

Anyone can create a free account with their email + password and log in — no approval, no allowlist, no gatekeeping. The landing page stays public; the analyser, tape, digest, portfolio, paper trading and playbooks unlock after log-in.

- **Sign in / Create account** — in the Log in modal, toggle between Sign in and Create account. Creating an account sends a confirmation email; click the link to log in.
- **Forgot password** — from the modal, "Forgot your password?" sends a reset link to your email. Click it to sign in, then set a new password from Your profile.
- **Owner login** — the old static username/password check is kept only as a hidden fallback for the site owner, collapsed under "Owner login" at the bottom of the modal. It is not the login any more.

## Supabase setup (database + email auth)

The app uses Supabase for email auth and for storing each user's profile, holdings, paper trades and sign-in history. The Supabase project is the PSX Copilot ("trading") project — **not** the Sixty / AFH Supabase project.

### 1. Run the database migration

Supabase Dashboard → SQL Editor → New query → paste the whole file `supabase/migrations/0001_profiles_and_user_data.sql` → Run. Do not run it through the app or any API.

It creates, all with Row Level Security so a user can only read/write their **own** rows:

| Table | What it stores |
|---|---|
| `profiles` | One row per user: email, name, avatar, `last_sign_in_at`, `sign_in_count`, created/updated. Upserted on every sign-up **and** sign-in. A database trigger also creates the row automatically when a new `auth.users` row appears. |
| `user_holdings` | Portfolio holdings saved from the tracker (ticker, quantity, buy price), one row per user + ticker. |
| `paper_trades` | Paper-trade history (ticker, buy/sell, quantity, price). |
| `auth_events` | One row per sign-up and per sign-in (`event` is `sign_up` or `sign_in`), with the user's email and timestamp. The app inserts a row on each successful sign-up/sign-in (and on email-confirmation via `/auth/callback`). |

### 2. Email provider — the only auth provider

Supabase Dashboard → Authentication → Providers → **Email**: make sure Email is enabled (it is the only provider used — there is no Google / OAuth sign-in in this app). If "Confirm email" is on (the default), new accounts must click the confirmation link in their email before they can log in; the app tells them that after sign-up.

### 3. Environment variables

Set these in Vercel → Settings → Environment Variables (and in `.env.local` for local dev). Names only — never commit values:

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key — a public client key, safe in the browser, **not** a secret |
| `SUPABASE_SECRET_KEY` | Server-only, optional, **not used by the app today**. Never put it in source, in `.env.example`, or in the browser. Only set it in Vercel if a future server feature needs it. |
| `ACCESS_USERNAME` / `ACCESS_PASSWORD` | Hidden owner-fallback login only (optional). |

Email log-in will **not** work until the Supabase env vars are set in Vercel and the site is redeployed (env vars only apply to deployments created after they are added). It also needs the migration above run in the Supabase dashboard — without the tables, sign-in still works but profiles/holdings/sign-in history cannot be saved.

## Setup & run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

Node 24+ and npm 10 required (developed on Node v24.22.1 / npm 10.9.4).

### Environment variables (all optional)

Copy `.env.example` to `.env.local`:

| Variable | Default | What it does |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | _(none)_ | Supabase project URL — required for email log-in |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | _(none)_ | Supabase publishable key (public client key) — required for email log-in |
| `PSX_LIVE_BASE_URL` | `https://api.psxlens.com` | Base URL for the live quote provider |
| `PSX_LENS_API_KEY` | _(none)_ | Free PSX Lens key — raises the rate limit 120 → 600 req/min |
| `LIVE_CACHE_SECONDS` | `60` | Server-side cache for live quotes |

No secrets are committed. `.env*` is git-ignored.

## Deploy on Vercel

This app is Vercel-ready: standard Next.js App Router, no custom server, no local-only dependencies, no database.

1. Push this repo to GitHub (`main` branch).
2. In Vercel: **Add New → Project → Import** the GitHub repo.
3. Framework preset: **Next.js** (auto-detected). No build settings needed beyond the default `npm run build`. Live quotes work without a key, but **log-in needs the Supabase env vars** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) set in Vercel before deploy — without them the email form shows "not configured".
4. (Optional) Add `PSX_LENS_API_KEY` in Vercel → Settings → Environment Variables for the higher PSX Lens rate limit.
5. Deploy. Every push to `main` redeploys automatically.

## Project structure

```
src/
  app/
    page.tsx            # whole app UI (analyser, tape, digest, portfolio, paper trading, playbooks, profile)
    layout.tsx          # metadata + fonts
    auth/callback/route.ts  # email-confirmation / password-reset callback (code -> session, records sign-in)
    api/live/route.ts   # server-side live quotes + indices (60s cache)
    api/access/route.ts # hidden owner-fallback login (static user, env vars only)
  data/
    tickers.ts          # 30 tickers: verdicts, scores, kill-switch, thesis
    tape.ts             # real NCCPL UIN data 13 Nov–2 Dec 2026 (14 days) + MA4 + FIPI/LIPI + NDM flags
    reference.ts        # ratios glossary, playbooks, digest, roadmap
  lib/
    live.ts             # PSX Lens client (server-side, cached, timestamped)
    supabase/
      client.ts         # browser Supabase client (publishable key only)
      server.ts         # server Supabase client (publishable key only)
      record.ts         # profile upsert + auth_events insert on sign-up/sign-in
supabase/
  migrations/
    0001_profiles_and_user_data.sql  # profiles, user_holdings, paper_trades, auth_events + RLS + new-user trigger (run in the Supabase SQL Editor)
```

## Disclaimer

Research, not advice. Not a recommendation to buy or sell any security. Past system notes are not a promise of future results. PSX market data is licensed — obtain a licence before commercial use. Shariah screening is a feature, not a fatwa. Get a Pakistan securities lawyer's read before launch, and definitely before any auto-trading.
