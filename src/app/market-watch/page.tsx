import type { Metadata } from "next";
import { MarketWatchRoute } from "@/components/market-watch";

export const metadata: Metadata = {
  title: "Market Watch — PSX Copilot",
  description:
    "The full PSX board from the PSX Data Portal — KSE-100 by default, with Main/GEM/Debt boards, futures markets, sector and index filters, and LDCP, open, high, low, current, change and volume.",
};

export default function Page() {
  return <MarketWatchRoute />;
}
