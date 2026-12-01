import Link from "next/link";
import type { ComponentProps } from "react";

/** In-page hashes stay plain anchors (MotionProvider scrolls to them); everything else uses next/link. */
export function SiteLink({ href, ...rest }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return <a href={href} {...rest} />;
  return <Link href={href} {...rest} />;
}
