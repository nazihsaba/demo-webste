import type { Metadata } from "next";
import { AdminTable, type AdminRow, type TemplateCard } from "@/components/admin/admin-table";
import { TEMPLATE_INFO, themeColors } from "@/components/templates";
import { categoryOf, factValues } from "@/lib/directory";
import { getAdminData } from "@/lib/get-business";
import { SITE } from "@/lib/site";
import { isSampleMode } from "@/lib/supabase";
import { TEMPLATE_IDS } from "@/lib/types";
import { describePhone } from "@/lib/view";

/**
 * The admin page: every business in one table, every template in one
 * grid. Locked with ADMIN_PASSWORD (see proxy.ts). Always fresh.
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const data = await getAdminData();

  const rows: AdminRow[] = data.businesses.map((b) => {
    const cat = categoryOf(b);
    const phone = describePhone(b.phone);
    const photos = new Set([b.imageUrl, ...(b.galleryUrls ?? [])].filter(Boolean)).size;
    const leads = data.leads?.[b.slug];
    return {
      slug: b.slug,
      name: b.business,
      category: b.category ?? "",
      sheetCategory: cat?.name.en ?? "",
      area: b.area ?? "",
      template: b.template,
      rating: b.rating ?? null,
      reviews: b.reviews ?? 0,
      phone: phone?.display ?? "",
      whatsapp: Boolean(phone?.isMobile),
      image: b.imageUrl ?? "",
      mapsUrl: b.mapsUrl ?? "",
      createdAt: data.createdAt[b.slug] ?? "",
      duplicateOf: data.duplicateOf[b.slug] ?? "",
      verified: Boolean(b.verified),
      leads: leads ? Object.values(leads).reduce((a, n) => a + n, 0) : null,
      leadsBy: leads ?? null,
      has: {
        photos,
        hours: Boolean(b.openingHours?.length || b.openingHoursToday),
        services: b.offerings?.length ?? 0,
        about: Boolean(b.about || b.editorialSummary),
        facts: (cat?.facts ?? []).filter((k) => b.attributes?.[k] !== undefined && factValues(b, k).length).length,
        factsTotal: cat?.facts.length ?? 0,
        location: b.lat !== undefined && b.lng !== undefined,
      },
    };
  });

  const templates: TemplateCard[] = TEMPLATE_IDS.map((id) => ({
    id,
    ...TEMPLATE_INFO[id],
    color: themeColors[id],
    count: rows.filter((r) => r.template === id && !r.duplicateOf).length,
  }));

  return (
    <AdminTable
      siteName={SITE.name.en}
      rows={rows}
      templates={templates}
      problem={data.problem}
      sampleMode={isSampleMode}
      locked={Boolean(process.env.ADMIN_PASSWORD)}
      leadsOn={Boolean(data.leads)}
    />
  );
}
