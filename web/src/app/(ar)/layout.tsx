import "lenis/dist/lenis.css";
import "@/styles/styles.css";
import "@/styles/rtl.css";
import type { ReactNode } from "react";
import { RootDocument } from "@/components/layout/RootDocument";

export { viewport } from "@/lib/seo";

export default function ArabicLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="ar">{children}</RootDocument>;
}
