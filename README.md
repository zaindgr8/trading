# trading

# PSX Copilot — PSX research, not advice

An analyst in your pocket for the Pakistan Stock Exchange: type a ticker, get the full 6-stage research verdict — forensics, valuation, tape, corporate actions — in plain language, with a score and the exact reasons. Then, later, a bot that trades the same rules for you.

Built on the 12-phase PSX equity research / trading system learned from Mehwish NDU Botim's audio lessons (via Google AI Studio) and the 6-tab CSV operating system Zain pasted on 1 Dec 2026. See `src/data/` — all system data lives there as TypeScript, derived from those sources.

**Research, not advice.** PSX Copilot is a research and education tool. It is not a licensed investment adviser, not a recommendation, and no returns are guaranteed. Scores are this app's own derivation from the system's checks — not figures from the lessons and not live prices.

## What is in the app

- **Ticker analyser** — all 30 system tickers (15 blue chips + 15 penny vault), each with verdict, app-derived 0–100 score, thesis, risks, kill-switch audit and the full 6-stage breakdown.
- **Tape tool** — real NCCPL UIN settlement data for 30 Nov & 1 Dec 2026 (market totals, per-stock UIN % both days, NDM off-market flags), with the correction that high UIN % alone is NOT a buy.
- **Daily Digest (1 Dec 2026)** — market tape summary, FIPI/LIPI reading framework, tape movers, corporate-action watch items (ANL court deadline, TELE right issue, PIBTL block).
- **Portfolio tracker** — in-session holdings, core 60–70% / satellite 30–40% band check, ADTV one-session exit check, dividend reinvestment log, zero-leverage guardrail.
- **Paper trading** — PKR 1M virtual cash, signal scanner, rule engine (buy only Quadrant-1 tape + passed kill-switch + valuation; sell Quadrant-2/3). Simulation only, no broker connection.
- **Playbooks & ratios** — sector-correct valuation, corporate actions, KMI-30 Shariah screen, 13-ratio glossary.
- **Roadmap** — analyser first, bot phase 2 via a partner API (no public retail broker API exists).

## Live data — what is live, what is a snapshot

There is **no official public PSX API**. PSX states market-data reuse needs a licence (`marketdatarequest@psx.com.pk`).

| Figure | Status | Source |
|---|---|---|
| Stock quotes & KSE-100 / KSE-30 / KMI-30 indices | **Live, but delayed** — published after the 15:30 PKT close, not real-time ticks | PSX Lens (`api.psxlens.com`), source data PSX. Free, no key needed (120 req/min; a free key raises it to 600). Verified by fetching `/v1/quotes/OGDC`, `/v1/quotes/PIBTL` and `/v1/indices` on 1 Dec 2026. |
| NCCPL UIN settlement % | **Snapshot — 30 Nov & 1 Dec 2026**, labelled with its date | NCCPL daily files (via BMA Research). Published ~5 PM daily, not real-time. |
| FIPI / LIPI flows | **Snapshot framework only** — cumulative totals are not in the files held, so no flow numbers are shown | System reading method only; needs the daily NCCPL FIPI/LIPI file. |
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
| `PSX_LIVE_BASE_URL` | `https://api.psxlens.com` | Base URL for the live quote provider |
| `PSX_LENS_API_KEY` | _(none)_ | Free PSX Lens key — raises the rate limit 120 → 600 req/min |
| `LIVE_CACHE_SECONDS` | `60` | Server-side cache for live quotes |

No secrets are committed. `.env*` is git-ignored.

## Deploy on Vercel

This app is Vercel-ready: standard Next.js App Router, no custom server, no local-only dependencies, no database.

1. Push this repo to GitHub (`main` branch).
2. In Vercel: **Add New → Project → Import** the GitHub repo.
3. Framework preset: **Next.js** (auto-detected). No build settings needed beyond the default `npm run build`. No environment variables are required for the basic deploy — live quotes work without a key.
4. (Optional) Add `PSX_LENS_API_KEY` in Vercel → Settings → Environment Variables for the higher PSX Lens rate limit.
5. Deploy. Every push to `main` redeploys automatically.

## Project structure

```
src/
  app/
    page.tsx            # whole app UI (analyser, tape, digest, portfolio, paper trading, playbooks)
    layout.tsx          # metadata + fonts
    api/live/route.ts   # server-side live quotes + indices (60s cache)
  data/
    tickers.ts          # 30 tickers: verdicts, scores, kill-switch, thesis
    tape.ts             # real NCCPL UIN data 30 Nov / 1 Dec 2026 + NDM flags
    reference.ts        # ratios glossary, playbooks, digest, roadmap
  lib/
    live.ts             # PSX Lens client (server-side, cached, timestamped)
```

## Disclaimer

Research, not advice. Not a recommendation to buy or sell any security. Past system notes are not a promise of future results. PSX market data is licensed — obtain a licence before commercial use. Shariah screening is a feature, not a fatwa. Get a Pakistan securities lawyer's read before launch, and definitely before any auto-trading.
