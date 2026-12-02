import type { Metadata } from "next";
import { HomeContent } from "@/components/home";

export const metadata: Metadata = {
  title: "PSX Copilot — An analyst in your pocket for the PSX",
  description:
    "Analyse any PSX ticker in plain language: forensics, valuation, NCCPL tape, corporate actions — with a score and the exact reasons. Research, not advice.",
};

export default function HomePage() {
  return <HomeContent />;
}
