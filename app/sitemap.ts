import type { MetadataRoute } from "next";
import { CATEGORIES, citiesOf, paths } from "@/lib/directory";
import { getAllBusinesses } from "@/lib/get-business";
import { href } from "@/lib/i18n";
import { siteUrl } from "@/lib/supabase";
import { cityCategoryParams } from "@/components/pages/directory-pages";

export const revalidate = 3600;

/** Every directory and business page, in English with its Arabic twin. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { businesses } = await getAllBusinesses();
  const pairs = await cityCategoryParams();
  const list = [
    "/",
    ...CATEGORIES.map((c) => paths.category(c.slug)),
    ...citiesOf(businesses).map((c) => paths.city(c.slug)),
    ...pairs.map((p) => paths.cityCategory(p.place, p.category)),
    ...businesses.map((b) => `/${b.slug}`),
  ];
  return list.map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    alternates: { languages: { en: `${base}${path === "/" ? "" : path}`, ar: `${base}${href("ar", path)}` } },
  }));
}
