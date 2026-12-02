import type { Metadata } from "next";
import { RoadmapRoute } from "@/components/roadmap";

export const metadata: Metadata = {
  title: "Roadmap — PSX Copilot",
  description:
    "Analyser first, bot phase 2 via a partner API — what PSX Copilot is building next.",
};

export default function Page() {
  return <RoadmapRoute />;
}
