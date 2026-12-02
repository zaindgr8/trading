import type { Metadata } from "next";
import { FaqPage } from "@/components/faq";

export const metadata: Metadata = {
  title: "FAQ — PSX Copilot",
  description:
    "Is this investment advice? Are the prices live? Short, honest answers before you ask.",
};

export default function Page() {
  return <FaqPage />;
}
