"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useSite } from "./SiteShell";
import { HeroPreview, LiveBanner, TapeStrip } from "./home-bits";
import { FeaturesGrid } from "./features";

/** Old single-page anchors and where they live now. */
const LEGACY_HASHES: Record<string, string> = {
  analyser: "/analyser",
  tape: "/tape",
  digest: "/digest",
  portfolio: "/portfolio",
  paper: "/paper",
  playbooks: "/playbooks",
  roadmap: "/roadmap",
  profile: "/profile",
  faq: "/faq",
  "what-you-get": "/features",
};

const GATED_TARGETS = new Set(
  Object.values(LEGACY_HASHES).filter((r) => r !== "/faq" && r !== "/features"),
);

/** Home — kept short: hero, preview, tape, market banner, features preview, how it works, who it's for, final CTA. */
export function HomeContent() {
  const { authed, openLogin, live, liveError, handleGatedClick } = useSite();
  const router = useRouter();
  const handledRef = useRef(false);

  // Old hash links (/#analyser, /#paper, …) still work: they land on the
  // matching route. Logged out + gated target -> the login modal opens
  // instead, and a successful login lands on that route.
  useEffect(() => {
    if (handledRef.current || authed === null) return;
    const hash = window.location.hash.replace("#", "");
    const target = LEGACY_HASHES[hash];
    if (!target) return;
    handledRef.current = true;
    if (authed) {
      router.replace(target);
    } else if (GATED_TARGETS.has(target)) {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => openLogin(target), 0);
    } else {
      router.replace(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  return (
    <>
      {/* Hero — the analyst's desk: scene on the right, headline on the calm paper at left. */}
      <section aria-label="Introduction" className="animate-fade-up relative overflow-hidden rounded-2xl">
        <div
          className="hero-scene absolute inset-0"
          role="img"
          aria-label="An analyst's desk: an open ledger of handwritten figures, a fountain pen and printed stock tables in warm morning light"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f7f4ee] via-[#f7f4ee]/85 to-[#f7f4ee]/10" aria-hidden />
        <div className="relative px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
          <p className="text-xs font-medium text-emerald-700">A 12-phase system · Research, not advice</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-medium leading-[1.05] tracking-[-0.02em] text-stone-900 sm:text-6xl lg:text-7xl">
            An analyst in your pocket for the <span className="text-emerald-800">PSX</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Type any ticker and get the full research verdict — forensics, valuation, tape, corporate actions — in plain
            language, with a score and the exact reasons. No tips, no rumours, no guesswork.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/analyser"
              onClick={(e) => handleGatedClick(e, "/analyser")}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-emerald-800 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-900"
            >
              Analyse a ticker
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
            <a
              href="/paper"
              onClick={(e) => handleGatedClick(e, "/paper")}
              className="inline-flex min-h-12 items-center rounded-lg border border-stone-300 bg-stone-50 px-6 py-3 text-sm font-medium text-stone-800 hover:border-emerald-700"
            >
              Paper trading — PKR 1M virtual
            </a>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {[
              ["30", "tickers researched"],
              ["6", "kill-switch checks per ticker"],
              ["14 days", "of real NCCPL tape data"],
              ["PKR 1M", "virtual paper-trading cash"],
            ].map(([big, small]) => (
              <div key={small}>
                <dt className="text-3xl font-medium tabular-nums text-stone-900">{big}</dt>
                <dd className="mt-0.5 text-xs text-stone-500">{small}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The analyser, previewed — the real MEBL report, rising from the hero's bottom edge. */}
      <div className="relative z-10 mx-4 -mt-10 sm:mx-8">
        <HeroPreview onOpen={(e) => handleGatedClick(e, "/analyser")} />
      </div>

      <TapeStrip />

      <LiveBanner live={live} liveError={liveError} />

      {/* What you get — a preview of the offer, in plain language. No pricing, product first. */}
      <section aria-label="What you get">
        <p className="text-xs font-medium text-emerald-700">What you get</p>
        <h2 className="mt-1 text-2xl font-medium sm:text-3xl">One place to research any PSX stock</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
          No tips, no Telegram rumours, no ten tabs open. You get a system, applied to every ticker, with the reasons
          shown — so you can decide for yourself.
        </p>
        <FeaturesGrid />
        <p className="mt-4">
          <Link
            href="/features"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:text-emerald-900"
          >
            All features
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </Link>
        </p>
      </section>

      {/* How it works — 3 steps, plain language. */}
      <div className="grid gap-6 sm:grid-cols-3">
        {[
          ["1", "Pick a ticker", "Search OGDC, PIBTL or any of the 30 researched names — blue chips and the penny vault."],
          ["2", "Read the verdict", "A 0–100 app-derived score, the kill-switch audit, and what would have to change for the verdict to change."],
          ["3", "Check the tape", "See real NCCPL settlement before you act — then test the same rules with PKR 1M of paper money."],
        ].map(([n, title, body]) => (
          <div key={n} className="border-t-2 border-stone-900/80 pt-4">
            <p className="font-display text-3xl text-emerald-800">{n}</p>
            <p className="mt-2 font-medium">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">{body}</p>
          </div>
        ))}
      </div>

      {/* Who it is for — new PSX investors who need a system, not tips. */}
      <section aria-label="Who it is for" className="rounded-2xl border border-stone-200/80 bg-stone-50 p-6 sm:p-8">
        <p className="text-xs font-medium text-emerald-700">Who it is for</p>
        <h2 className="mt-1 text-2xl font-medium">Built for new PSX investors who want a system — not tips</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
          If you are starting out on the Pakistan Stock Exchange and you are tired of WhatsApp rumours, “hot tips” and
          charts you do not understand, this is for you. PSX Copilot gives you the same checklist a serious analyst runs —
          forensics first, valuation second, tape last — and explains every answer in plain language, so you learn the system
          while you use it.
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">
          It is not for people looking for a guaranteed pick, a shortcut, or someone to trade for them. There are no
          guaranteed picks here — and if a stock fails the kill-switch, the app tells you to walk away.
        </p>
      </section>

      {/* Final call to action — back to the analyser. */}
      <section aria-label="Start analysing" className="rounded-2xl border border-stone-200/80 bg-stone-50 p-6 text-center sm:p-10">
        <h2 className="font-display text-3xl font-medium sm:text-4xl">Stop guessing. Start with one ticker</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
          Pick any of the 30 researched stocks and see the verdict, the score and the exact reasons — free, in under a minute.
        </p>
        <a
          href="/analyser"
          onClick={(e) => handleGatedClick(e, "/analyser")}
          className="mt-5 inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-emerald-800 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-900"
        >
          Analyse a ticker
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </a>
      </section>
    </>
  );
}
