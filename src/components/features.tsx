"use client";

import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Newspaper,
  Search,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useSite } from "./SiteShell";

export interface FeatureDef {
  icon: LucideIcon;
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  wide?: boolean;
}

/** The seven things PSX Copilot gives you — same copy on home and /features. */
export const FEATURES: FeatureDef[] = [
  {
    icon: Search,
    title: "30-ticker analyser",
    body: "Pick any of 30 researched stocks — 15 blue chips and 15 penny names. You get a verdict (Accumulate, Trade, Monitor, Avoid), a 0–100 score, the thesis in plain words, the risks, and the entry idea.",
    href: "/analyser",
    linkLabel: "Open the analyser",
    wide: true,
  },
  {
    icon: ShieldCheck,
    title: "Kill-switch audit",
    body: "A 12-minute forensic check on every ticker — auditor opinion, debt, cash flow, earnings quality, free float, market-cap maths. If it fails, the app says so plainly and blocks the trade.",
    href: "/analyser",
    linkLabel: "See it in the analyser",
  },
  {
    icon: Activity,
    title: "Real NCCPL tape tool",
    body: "Real settlement data from NCCPL for 13 Nov–10 Dec 2026 (20 trading days) — who actually took delivery, and who was just day-trading — with the 3–4 day moving average and the warning that high settlement alone is never a buy.",
    href: "/tape",
    linkLabel: "Open the tape tool",
  },
  {
    icon: Newspaper,
    title: "Daily digest",
    body: "A short daily briefing: what the market did, what the tape says, and which corporate actions need your attention — with the exact protocol for each one.",
    href: "/digest",
    linkLabel: "Read the digest",
  },
  {
    icon: Wallet,
    title: "Portfolio tracker",
    body: "Add your holdings and see your core 60–70% / satellite 30–40% balance, whether each position can exit in one session, and a dividend log that keeps you reinvesting 100%. No margin — the guardrail blocks it.",
    href: "/portfolio",
    linkLabel: "Open the portfolio tracker",
  },
  {
    icon: TrendingUp,
    title: "Paper trading — PKR 1M virtual",
    body: "Practise the exact same rules with PKR 1,000,000 of virtual cash. The scanner only buys on Quadrant-1 tape plus a passed kill-switch — and tells you why it blocked everything else. No real money, no broker connection.",
    href: "/paper",
    linkLabel: "Try paper trading",
  },
  {
    icon: BookOpen,
    title: "Playbooks & ratios glossary",
    body: "The valuation playbook by sector, the corporate-actions playbook (rights, buybacks, bonus, splits, IPOs, dividends), the customer-advances (float) check, the Shariah screen, and 13 ratios explained in plain language.",
    href: "/playbooks",
    linkLabel: "Open the playbooks",
  },
];

function FeatureCard({ feature }: { feature: FeatureDef }) {
  const { authed, handleGatedClick } = useSite();
  const Icon = feature.icon;
  return (
    <div
      className={`flex flex-col rounded-2xl border border-stone-200/80 bg-stone-50 p-6 ${
        feature.wide ? "sm:col-span-2" : ""
      }`}
    >
      <Icon className="h-4 w-4 text-stone-500" strokeWidth={1.5} aria-hidden />
      <p className="mt-3 font-medium">{feature.title}</p>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-stone-600">{feature.body}</p>
      <a
        href={feature.href}
        onClick={(e) => {
          // Every feature is a gated tool: logged out -> login modal, then land there.
          if (!authed) handleGatedClick(e, feature.href);
        }}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:text-emerald-900"
      >
        {feature.linkLabel}
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
      </a>
    </div>
  );
}

export function FeaturesGrid() {
  return (
    <div className="mt-6 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map((f) => (
        <FeatureCard key={f.title} feature={f} />
      ))}
    </div>
  );
}

/** /features — the full offer, each card linking to its tool. */
export function FeaturesPage() {
  return (
    <section aria-label="What you get">
      <p className="text-xs font-medium text-emerald-700">What you get</p>
      <h2 className="mt-1 text-2xl font-medium sm:text-3xl">One place to research any PSX stock</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
        No tips, no Telegram rumours, no ten tabs open. You get a system, applied to every ticker, with the reasons
        shown — so you can decide for yourself.
      </p>
      <FeaturesGrid />
    </section>
  );
}
