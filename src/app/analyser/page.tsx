import type { Metadata } from "next";
import { AnalyserRoute } from "@/components/analyser";

export const metadata: Metadata = {
  title: "Analyser — PSX Copilot",
  description:
    "Search any of 30 researched PSX tickers and get the verdict, score, kill-switch audit and entry idea — in plain language.",
};

export default function Page() {
  return <AnalyserRoute />;
}
