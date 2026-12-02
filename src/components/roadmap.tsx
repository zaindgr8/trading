"use client";

import { RequireAuth } from "./SiteShell";
import { Section } from "./shared";

import { BLUE_CHIPS, PENNY_VAULT } from "@/data/tickers";
import { ROADMAP } from "@/data/reference";

export function RoadmapContent() {
  return (
    <div className="space-y-4 text-sm">
      {ROADMAP.map((r) => (
        <div key={r.phase} className="rounded-xl border border-stone-200 p-4">
          <p className="font-medium">{r.phase}</p>
          <p className="mt-1 text-stone-700">{r.title}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
            {r.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      ))}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 p-4">
          <p className="font-medium">Blue-chip watchlist ({BLUE_CHIPS.length})</p>
          <p className="mt-1 text-xs text-stone-600">{BLUE_CHIPS.map((t) => t.symbol).join(" · ")}</p>
        </div>
        <div className="rounded-xl border border-stone-200 p-4">
          <p className="font-medium">Penny vault ({PENNY_VAULT.length})</p>
          <p className="mt-1 text-xs text-stone-600">{PENNY_VAULT.map((t) => t.symbol).join(" · ")}</p>
        </div>
      </div>
    </div>
  );
}

/** /roadmap — gated behind log-in, as it was on the single page. */
export function RoadmapRoute() {
  return (
    <RequireAuth target="/roadmap">
      <Section
        id="roadmap"
        kicker="What's next"
        title="Roadmap"
        sub="Analyser first, bot phase 2 via a partner API — there is no public retail broker API."
      >
        <RoadmapContent />
      </Section>
    </RequireAuth>
  );
}
