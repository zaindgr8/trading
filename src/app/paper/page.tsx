import type { Metadata } from "next";
import { PaperRoute } from "@/components/paper";

export const metadata: Metadata = {
  title: "Paper Trading — PSX Copilot",
  description:
    "Practise the system's rules with PKR 1,000,000 of virtual cash. Simulation only — no real money, no broker connection.",
};

export default function Page() {
  return <PaperRoute />;
}
