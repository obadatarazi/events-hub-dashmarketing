import type { ReactNode } from "react";
import type { Lang } from "@/content/types";
import { MotionProvider } from "../motion/MotionProvider";

/* Google Fonts stay as a <link> (not next/font) because the 3D canvas textures draw text by the family name "Poppins". */
const FONTS: Record<Lang, string> = {
  en: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Roboto:wght@400;500&family=Vujahday+Script&display=swap",
  ar: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Poppins:wght@400;500;600;700;800;900&family=Roboto:wght@400;500&display=swap",
};

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS[lang]} />
      </head>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
