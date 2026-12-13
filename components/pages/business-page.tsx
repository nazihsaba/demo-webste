import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { templates, themeColors } from "@/components/templates";
import { getAllSlugs, getBusiness } from "@/lib/get-business";
import { href, type Lang } from "@/lib/i18n";
import { buildView } from "@/lib/view";

/**
 * One business: its data, dressed in its template, in one language.
 * The same business is at /<slug> (English) and /ar/<slug> (Arabic).
 */

/** hreflang links between the English and Arabic copies. */
function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return { canonical: href(lang, path), languages: { en: path, ar: href("ar", path) } };
}

export async function businessParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function businessMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const b = await getBusiness(slug);
  if (!b) return { title: lang === "ar" ? "غير موجود" : "Not found" };

  const v = buildView(b, lang);
  const title = v.kicker ? `${v.name.primary}, ${v.kicker}` : v.name.primary;
  const description = v.about.length > 160 ? `${v.about.slice(0, 157).trimEnd()}...` : v.about;
  return {
    title,
    description,
    alternates: alternates(lang, `/${slug}`),
    // The English route draws the WhatsApp card; Arabic reuses it.
    openGraph: { title, description, type: "website", ...(lang === "ar" ? { images: [`/${slug}/opengraph-image`] } : {}) },
  };
}

export async function businessViewport(slug: string): Promise<Viewport> {
  const b = await getBusiness(slug);
  return { themeColor: themeColors[b?.template ?? "general"] };
}

export async function BusinessPage({ lang, slug }: { lang: Lang; slug: string }) {
  const b = await getBusiness(decodeURIComponent(slug));
  if (!b) notFound();
  const Template = templates[b.template];
  return <Template b={b} lang={lang} />;
}
