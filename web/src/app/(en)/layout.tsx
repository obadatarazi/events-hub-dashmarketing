import "lenis/dist/lenis.css";
import "@/styles/styles.css";
import type { ReactNode } from "react";
import { RootDocument } from "@/components/layout/RootDocument";

export { viewport } from "@/lib/seo";

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
