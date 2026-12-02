"use client";

import { RequireAuth } from "./SiteShell";
import { Section } from "./shared";

import {
  ADVANCES_CHECK,
  CORPORATE_ACTIONS,
  RATIOS,
  SHARIAH_SCREEN,
  VALUATION_PLAYBOOK,
} from "@/data/reference";

export function PlaybooksSection() {
  return (
    <div className="space-y-6 text-sm">
      <div>
        <h4 className="font-medium">Valuation — right tool for the sector</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {VALUATION_PLAYBOOK.map((v) => (
            <div key={v.sector} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{v.sector}: {v.tool}</p>
              <p className="text-xs text-zinc-600">{v.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">Rules: use at least 2 ratios; compare same sector and 5-year history; cheap can be a value trap — ask why it is cheap; fair value is a range, not an exact number.</p>
      </div>
      <div>
        <h4 className="font-medium">Corporate actions playbook</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {CORPORATE_ACTIONS.map((c) => (
            <div key={c.title} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{c.title}</p>
              <p className="mt-1 text-xs text-zinc-700">{c.mechanism}</p>
              <p className="mt-1 text-xs"><span className="font-medium">Protocol:</span> {c.protocol}</p>
              <p className="mt-1 text-xs text-red-700"><span className="font-medium">Trap:</span> {c.trap}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-medium">{ADVANCES_CHECK.title}</h4>
        <p className="mt-1 text-xs text-zinc-500">Source: {ADVANCES_CHECK.source}. A new lens from the audio lessons — it does not exist in the written 12-phase system yet.</p>
        <p className="mt-2 text-zinc-700">{ADVANCES_CHECK.mechanism}</p>
        <p className="mt-2 font-semibold">Checks</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {ADVANCES_CHECK.checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-2 font-semibold">Risks</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {ADVANCES_CHECK.risks.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{ADVANCES_CHECK.flag}</p>
      </div>
      <div>
        <h4 className="font-medium">Shariah screen (KMI-30) — as a quality filter</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-700">
          {SHARIAH_SCREEN.map((s) => (
            <li key={s.rule}>{s.rule}: <span className="font-medium">{s.limit}</span></li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-zinc-500">Passing the screen is not a guarantee of returns. The screen is a feature, not a fatwa.</p>
      </div>
      <div id="ratios" className="scroll-mt-24">
        <h4 className="font-medium">Ratios glossary — 13 ratios</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead>
              <tr className="border-b text-left text-zinc-500">
                <th className="py-2 pr-2">Ratio</th>
                <th className="py-2 pr-2">Formula</th>
                <th className="py-2 pr-2">Healthy</th>
                <th className="py-2">Sectors / meaning</th>
              </tr>
            </thead>
            <tbody>
              {RATIOS.map((r) => (
                <tr key={r.name} className="border-b border-zinc-100 align-top">
                  <td className="py-1.5 pr-2 font-semibold">{r.name}</td>
                  <td className="py-1.5 pr-2">{r.formula}</td>
                  <td className="py-1.5 pr-2">{r.healthy}</td>
                  <td className="py-1.5">{r.sectors} — {r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** /playbooks — playbooks + ratios glossary, gated behind log-in (as before). */
export function PlaybooksRoute() {
  return (
    <RequireAuth target="/playbooks">
      <Section
        id="playbooks"
        kicker="Learn the system"
        title="Playbooks & ratios"
        sub="Valuation by sector, corporate actions, the customer-advances (float) check, Shariah screen, and the 13-ratio glossary from the system."
      >
        <PlaybooksSection />
      </Section>
    </RequireAuth>
  );
}
