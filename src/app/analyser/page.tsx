import type { Metadata } from "next";
import { AnalyserRoute } from "@/components/analyser";

export const metadata: Metadata = {
  title: "Analyser — PSX Copilot",
  description:
    "Search any of 30 researched PSX tickers for the verdict, score, kill-switch audit and entry idea — plus live data and price history for every KSE-100 constituent and the full 1,076-symbol DPS universe. Unresearched tickers show live data only, never an invented verdict.",
};

export default function Page() {
  return <AnalyserRoute />;
}
