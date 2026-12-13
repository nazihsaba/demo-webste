import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { allowIndexing, SITE } from "@/lib/site";
import { siteUrl } from "@/lib/supabase";
import "../../globals.css";

/** Root of the Arabic site: right-to-left. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE.name.ar, template: `%s · ${SITE.name.ar}` },
  // Off until you decide to be in search results (see lib/site.ts).
  robots: allowIndexing ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={fontVariables}>{children}</body>
    </html>
  );
}
