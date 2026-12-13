import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { mascotRules } from "@/content/legal/mascotRules";
import { pages } from "@/content/marketing/pages";

export const metadata: Metadata = { title: pages.mascotContestRules.title, description: pages.mascotContestRules.description, alternates: { canonical: pages.mascotContestRules.path } };

/** Official rules of the Mascot Contest: the legal page layout (as /terms-of-service). Copy: src/content/legal/mascotRules.ts. */
export default function Page() {
  return <LegalPage doc={mascotRules} headingScale="policy" />;
}
