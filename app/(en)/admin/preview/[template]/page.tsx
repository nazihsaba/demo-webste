import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TEMPLATE_INFO, templates } from "@/components/templates";
import { sampleFor } from "@/lib/get-business";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/types";

/**
 * Any template, filled with its sample business, so a design can be
 * checked before any real business uses it. ?lang=ar shows the Arabic.
 */
export const metadata: Metadata = { title: "Template preview", robots: { index: false, follow: false } };

export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ template: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { template } = await params;
  const { lang: q } = await searchParams;
  if (!TEMPLATE_IDS.includes(template as TemplateId)) notFound();
  const id = template as TemplateId;
  const b = sampleFor(id);
  if (!b) notFound();
  const lang = q === "ar" ? "ar" : "en";
  const Template = templates[id];
  const other = lang === "ar" ? `/admin/preview/${id}` : `/admin/preview/${id}?lang=ar`;

  return (
    <>
      <div className="sticky top-0 z-50 flex flex-wrap items-center gap-x-4 gap-y-1 bg-zinc-900 px-4 py-2 text-sm text-white" dir="ltr">
        <Link href="/admin" className="font-semibold hover:underline">
          ← Admin
        </Link>
        <span className="text-white/60">
          Preview: {TEMPLATE_INFO[id].name} template, sample business
        </span>
        <Link href={other} className="ms-auto rounded-full border border-white/25 px-3 py-0.5 hover:border-white/60">
          {lang === "ar" ? "English" : "العربية"}
        </Link>
      </div>
      <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
        <Template b={b} lang={lang} />
      </div>
    </>
  );
}
