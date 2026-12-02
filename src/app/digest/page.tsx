import type { Metadata } from "next";
import { DigestRoute } from "@/components/digest";

export const metadata: Metadata = {
  title: "Daily Digest — PSX Copilot",
  description:
    "The daily PSX briefing: market tape, FIPI/LIPI framework, tape movers and corporate-action watch items.",
};

export default function Page() {
  return <DigestRoute />;
}
