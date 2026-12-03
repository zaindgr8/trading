import type { Metadata } from "next";
import { ScreenerRoute } from "@/components/screener";

export const metadata: Metadata = {
  title: "Screener — PSX Copilot",
  description:
    "Filter the PSX traded universe by P/E, dividend yield, free float, 30-day average volume, change and market cap — from the PSX Data Portal.",
};

export default function Page() {
  return <ScreenerRoute />;
}
