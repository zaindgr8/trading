"use client";

import { Section } from "./shared";

export const FAQ_ITEMS: [string, string][] = [
  [
    "Is this investment advice?",
    "No. PSX Copilot is research, not advice. It is a research and education tool built on a learned 12-phase system. It is not a licensed investment adviser, not a recommendation to buy or sell, and no returns are guaranteed. You make your own decision.",
  ],
  [
    "Are the prices live?",
    "No — they are delayed. Quotes come from PSX Lens (source data PSX) and are published after the 15:30 PKT close, not as real-time ticks. Every live figure shows its timestamp and source, and if the fetch fails the app falls back to the labelled 2 Dec 2026 snapshot — it never invents a price.",
  ],
  [
    "Is the trading real?",
    "No. Paper trading only — PKR 1,000,000 of virtual cash, no real money, no broker connection, no live orders. It exists so you can practise the system's rules before risking anything real.",
  ],
  [
    "What does the score mean?",
    "The 0–100 score is this app's own derivation from the system's checks — verdict, kill-switch, tape and valuation. It is not a figure from the lessons and not a live price.",
  ],
  [
    "Why do some good-looking stocks say Avoid?",
    "Because the kill-switch comes first. A stock can have a great story and still fail on debt, cash flow, governance or free float — WAVES settled 98% on 1 Dec and is still Avoid. The system would rather miss a trade than hold a trap.",
  ],
];

export function FaqContent() {
  return (
    <div className="mt-4 space-y-4">
      {FAQ_ITEMS.map(([q, a]) => (
        <div key={q} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0">
          <p className="font-medium">{q}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">{a}</p>
        </div>
      ))}
    </div>
  );
}

/** /faq — public, as before. */
export function FaqPage() {
  return (
    <Section id="faq" kicker="Questions" title="Before you ask">
      <FaqContent />
    </Section>
  );
}
