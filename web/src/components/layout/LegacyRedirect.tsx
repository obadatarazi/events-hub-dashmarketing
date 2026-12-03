"use client";

import { useEffect } from "react";
import { BASE_PATH } from "@/lib/paths";

/** Old /ar URLs. Static export cannot emit HTTP redirects, so the page moves the browser. */
export function LegacyRedirect({ to }: { to: string }) {
  const href = `${BASE_PATH}${to}`;
  useEffect(() => {
    window.location.replace(href);
  }, [href]);
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <p style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
        <a href={href}>العربية</a>
      </p>
    </>
  );
}
