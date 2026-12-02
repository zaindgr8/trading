"use client";

import { RequireAuth } from "./SiteShell";
import { Section } from "./shared";

import { DIGEST, KSE100_TECHNICAL } from "@/data/reference";

export function DigestSection() {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      <div>
        <h4 className="font-medium">Market tape summary</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.marketSummary}</p>
      </div>
      <div>
        <h4 className="font-medium">KSE-100 technical levels — {KSE100_TECHNICAL.source}</h4>
        <p className="mt-1 text-zinc-700">
          Close <span className="font-medium">{KSE100_TECHNICAL.close.toLocaleString("en-PK")}</span> ({KSE100_TECHNICAL.change >= 0 ? "+" : ""}
          {KSE100_TECHNICAL.change}, +{KSE100_TECHNICAL.changePct}%) · RSI <span className="font-medium">{KSE100_TECHNICAL.rsi}</span> ·{" "}
          {KSE100_TECHNICAL.detail}
        </p>
        <p className="mt-1 text-zinc-700">
          Support: <span className="font-medium">{KSE100_TECHNICAL.support.join(" / ")}</span> · Resistance:{" "}
          <span className="font-medium">{KSE100_TECHNICAL.resistance.join(" / ")}</span> · Stance: <span className="font-medium">{KSE100_TECHNICAL.stance}</span>
        </p>
        <p className="mt-1 text-zinc-700">
          Next catalyst: {KSE100_TECHNICAL.catalyst} Policy rate: {KSE100_TECHNICAL.policyRate}
        </p>
        <p className="mt-1 text-xs text-zinc-500">{KSE100_TECHNICAL.priorDay}</p>
      </div>
      <div>
        <h4 className="font-medium">FIPI / LIPI reading framework</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.fipiLipi}</p>
        <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{DIGEST.fipiLipiNote}</p>
      </div>
      <div>
        <h4 className="font-medium">Tape-signal movers (from the real prints)</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.movers.map((m) => (
            <li key={m.symbol}><span className="font-medium">{m.symbol}:</span> {m.text}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="font-medium">Corporate-action watch items</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.watchItems.map((w) => (
            <li key={w.symbol}><span className="font-medium">{w.symbol}:</span> {w.text}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** /digest — the daily briefing, gated behind log-in. */
export function DigestRoute() {
  return (
    <RequireAuth target="/digest">
      <Section
        id="digest"
        kicker="Daily briefing"
        title={`Daily Digest — ${DIGEST.date}`}
        sub="Market tape, FIPI/LIPI framework, tape movers and corporate-action watch items."
      >
        <DigestSection />
      </Section>
    </RequireAuth>
  );
}
