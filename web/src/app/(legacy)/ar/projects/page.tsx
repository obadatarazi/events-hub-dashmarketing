import type { Metadata } from "next";
import { LegacyRedirect } from "@/components/layout/LegacyRedirect";
import { absolute } from "@/lib/paths";

const href = absolute("/#projects");

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: href },
};

export default function Page() {
  return <LegacyRedirect to="/#projects" />;
}
