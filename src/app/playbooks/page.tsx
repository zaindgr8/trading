import type { Metadata } from "next";
import { PlaybooksRoute } from "@/components/playbooks";

export const metadata: Metadata = {
  title: "Playbooks — PSX Copilot",
  description:
    "Valuation by sector, corporate actions, the customer-advances check, the Shariah screen, and 13 ratios explained.",
};

export default function Page() {
  return <PlaybooksRoute />;
}
