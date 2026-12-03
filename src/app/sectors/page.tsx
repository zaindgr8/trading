import type { Metadata } from "next";
import { SectorsRoute } from "@/components/sectors";

export const metadata: Metadata = {
  title: "Sectors & KSE-100 — PSX Copilot",
  description:
    "All 38 PSX sectors with advance/decline, turnover and market cap — plus the full KSE-100 constituent list with index weights, from the PSX Data Portal.",
};

export default function Page() {
  return <SectorsRoute />;
}
