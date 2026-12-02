import type { Metadata } from "next";
import { FeaturesPage } from "@/components/features";

export const metadata: Metadata = {
  title: "Features — PSX Copilot",
  description:
    "Everything PSX Copilot gives you: the 30-ticker analyser, kill-switch audit, real NCCPL tape, daily digest, portfolio tracker, paper trading, playbooks and ratios.",
};

export default function Page() {
  return <FeaturesPage />;
}
