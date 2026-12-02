import type { Metadata } from "next";
import { ProfileRoute } from "@/components/profile";

export const metadata: Metadata = {
  title: "Your Profile — PSX Copilot",
  description: "Your PSX Copilot account: profile, sign-in history and password.",
};

export default function Page() {
  return <ProfileRoute />;
}
