import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/site";
import { siteUrl } from "@/lib/supabase";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
