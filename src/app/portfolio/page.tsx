import type { Metadata } from "next";
import { PortfolioRoute } from "@/components/portfolio";

export const metadata: Metadata = {
  title: "Portfolio — PSX Copilot",
  description:
    "Track your holdings against the core 60–70% / satellite 30–40% band, with the ADTV exit rule and dividend log.",
};

export default function Page() {
  return <PortfolioRoute />;
}
