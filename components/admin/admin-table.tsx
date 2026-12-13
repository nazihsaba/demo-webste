"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TemplateId } from "@/lib/types";

export type AdminRow = {
  slug: string;
  name: string;
  category: string;
  sheetCategory: string;
  area: string;
  template: TemplateId;
  rating: number | null;
  reviews: number;
  phone: string;
  whatsapp: boolean;
  image: string;
  mapsUrl: string;
  createdAt: string;
  duplicateOf: string;
  verified: boolean;
  leads: number | null;
  leadsBy: Record<string, number> | null;
  has: { photos: number; hours: boolean; services: number; about: boolean; facts: number; factsTotal: number; location: boolean };
};

export type TemplateCard = { id: TemplateId; name: string; row?: number; reference?: string; for: string; color: string; count: number };

type Missing = "" | "photo" | "phone" | "hours" | "services" | "facts" | "duplicates";
type Sort = "newest" | "name" | "rating" | "reviews" | "leads";

const MISSING: { id: Missing; label: string }[] = [
  { id: "", label: "Everything" },
  { id: "photo", label: "No photo" },
  { id: "phone", label: "No phone" },
  { id: "hours", label: "No hours" },
  { id: "services", label: "No services" },
  { id: "facts", label: "No category facts" },
  { id: "duplicates", label: "Duplicates" },
];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

export function AdminTable({
  siteName,
  rows,
  templates,
  problem,
  sampleMode,
  locked,
  leadsOn,
}: {
  siteName: string;
  rows: AdminRow[];
  templates: TemplateCard[];
  problem?: string;
  sampleMode: boolean;
  locked: boolean;
  leadsOn: boolean;
}) {
  const [q, setQ] = useState("");
  const [template, setTemplate] = useState<TemplateId | "">("");
  const [missing, setMissing] = useState<Missing>("");
  const [sort, setSort] = useState<Sort>("newest");

  const info = useMemo(() => new Map(templates.map((t) => [t.id, t])), [templates]);

  const shown = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const list = rows.filter((r) => {
      if (template && r.template !== template) return false;
      if (missing === "photo" && r.has.photos) return false;
      if (missing === "phone" && r.phone) return false;
      if (missing === "hours" && r.has.hours) return false;
      if (missing === "services" && r.has.services) return false;
      if (missing === "facts" && (r.has.facts || !r.has.factsTotal)) return false;
      if (missing === "duplicates" && !r.duplicateOf) return false;
      if (!words.length) return true;
      const hay = norm(`${r.name} ${r.category} ${r.sheetCategory} ${r.area} ${r.slug} ${r.phone}`);
      return words.every((w) => hay.includes(w));
    });
    const by: Record<Sort, (a: AdminRow, b: AdminRow) => number> = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      name: (a, b) => a.name.localeCompare(b.name),
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
      reviews: (a, b) => b.reviews - a.reviews,
      leads: (a, b) => (b.leads ?? 0) - (a.leads ?? 0),
    };
    return [...list].sort(by[sort]);
  }, [rows, q, template, missing, sort]);

  const live = rows.filter((r) => !r.duplicateOf);
  const totalLeads = rows.reduce((a, r) => a + (r.leads ?? 0), 0);
  const stats = [
    { label: "Businesses", value: live.length },
    { label: "With photos", value: live.filter((r) => r.has.photos).length },
    { label: "On WhatsApp", value: live.filter((r) => r.whatsapp).length },
    { label: "Duplicates hidden", value: rows.length - live.length },
    ...(leadsOn ? [{ label: "Leads", value: totalLeads }] : []),
  ];

  const input = "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus-visible:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/10";

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-4 sm:px-6">
          <h1 className="text-lg font-semibold tracking-tight">{siteName} admin</h1>
          <span className="text-sm text-zinc-500">Every business, and which page design it gets</span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
        {/* Warnings */}
        {!locked || sampleMode || problem ? (
          <div className="space-y-2">
            {problem ? <Note tone="red">{problem}</Note> : null}
            {sampleMode ? <Note tone="amber">Showing the built-in sample businesses (USE_SAMPLE_DATA is on), not your Supabase data.</Note> : null}
            {!locked ? <Note tone="amber">This page is open to anyone with the link. Add ADMIN_PASSWORD in Vercel to lock it.</Note> : null}
          </div>
        ) : null}

        {/* Numbers */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
              <p className="text-sm text-zinc-500">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Templates */}
        <section aria-labelledby="templates">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="templates" className="text-base font-semibold">
              Templates
            </h2>
            <p className="text-sm text-zinc-500">The business type picks the template. Click a count to filter the table.</p>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {templates.map((t) => (
              <li key={t.id} className={`flex flex-col rounded-xl border bg-white p-4 ${template === t.id ? "border-zinc-900 ring-2 ring-zinc-900/10" : "border-zinc-200"}`}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 size-5 shrink-0 rounded-md border border-zinc-200" style={{ background: t.color }} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-zinc-500">
                      {t.row ? `Sheet row ${t.row}` : "Fallback"}
                      {t.reference ? ` · like ${t.reference}` : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-zinc-600">{t.for}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-sm">
                  <button
                    type="button"
                    onClick={() => setTemplate(template === t.id ? "" : t.id)}
                    className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium tabular-nums hover:bg-zinc-200"
                    aria-pressed={template === t.id}
                  >
                    {t.count} {t.count === 1 ? "business" : "businesses"}
                  </button>
                  <Link href={`/admin/preview/${t.id}`} className="text-zinc-600 underline underline-offset-2 hover:text-zinc-900">
                    Preview
                  </Link>
                  <Link href={`/admin/preview/${t.id}?lang=ar`} className="text-zinc-600 underline underline-offset-2 hover:text-zinc-900">
                    عربي
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Businesses */}
        <section aria-labelledby="businesses">
          <h2 id="businesses" className="text-base font-semibold">
            Businesses
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, category, area, phone" aria-label="Search" className={`${input} min-w-0 flex-1 basis-64`} />
            <select value={template} onChange={(e) => setTemplate(e.target.value as TemplateId | "")} aria-label="Template" className={input}>
              <option value="">All templates</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select value={missing} onChange={(e) => setMissing(e.target.value as Missing)} aria-label="Show" className={input}>
              {MISSING.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className={input}>
              <option value="newest">Newest</option>
              <option value="name">Name</option>
              <option value="rating">Rating</option>
              <option value="reviews">Reviews</option>
              {leadsOn ? <option value="leads">Leads</option> : null}
            </select>
          </div>
          <p className="mt-3 text-sm text-zinc-500">
            {shown.length} of {rows.length} shown
          </p>

          {shown.length ? (
            <ul className="mt-3 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white">
              {shown.map((r) => {
                const t = info.get(r.template);
                return (
                  <li key={r.slug} className={`grid gap-3 p-4 md:grid-cols-[3.5rem_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-center ${r.duplicateOf ? "bg-zinc-50 opacity-70" : ""}`}>
                    {/* Photo */}
                    <div className="hidden size-14 overflow-hidden rounded-lg bg-zinc-100 md:block">
                      {r.image ? (
                        // Thumbnails from any host; next/image would need every host listed.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.image} alt="" loading="lazy" className="size-full object-cover" />
                      ) : null}
                    </div>

                    {/* Name */}
                    <div className="min-w-0">
                      <p className="truncate font-semibold" dir="auto">
                        {r.name}
                        {r.verified ? <span className="ms-1.5 text-xs text-emerald-700">✓ verified</span> : null}
                      </p>
                      <p className="truncate text-sm text-zinc-500">{[r.category, r.area].filter(Boolean).join(" · ") || "No category"}</p>
                      {r.duplicateOf ? <p className="text-xs text-amber-700">Duplicate of {r.duplicateOf}, hidden</p> : null}
                    </div>

                    {/* Template, rating, phone */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2 py-0.5">
                        <span className="size-2.5 rounded-sm border border-zinc-300" style={{ background: t?.color }} aria-hidden="true" />
                        {t?.name}
                      </span>
                      {r.rating !== null ? (
                        <span className="tabular-nums">
                          ★ {r.rating.toFixed(1)} <span className="text-zinc-500">({r.reviews})</span>
                        </span>
                      ) : null}
                      {r.phone ? <span className={`tabular-nums ${r.whatsapp ? "text-emerald-700" : "text-zinc-500"}`}>{r.whatsapp ? "WhatsApp" : "Landline"}</span> : null}
                      {r.leads !== null ? (
                        <span className="text-zinc-600" title={Object.entries(r.leadsBy ?? {}).map(([k, n]) => `${k}: ${n}`).join(", ")}>
                          {r.leads} leads
                        </span>
                      ) : null}
                    </div>

                    {/* What the page has */}
                    <ul className="flex flex-wrap gap-1.5 text-xs">
                      <Has ok={r.has.photos > 0} label={r.has.photos ? `${r.has.photos} photo${r.has.photos > 1 ? "s" : ""}` : "Photos"} />
                      <Has ok={Boolean(r.phone)} label="Phone" />
                      <Has ok={r.has.hours} label="Hours" />
                      <Has ok={r.has.services > 0} label={r.has.services ? `${r.has.services} services` : "Services"} />
                      <Has ok={r.has.location} label="Map" />
                      <Has ok={r.has.about} label="About" />
                      {r.has.factsTotal ? <Has ok={r.has.facts > 0} label={`Facts ${r.has.facts}/${r.has.factsTotal}`} /> : null}
                    </ul>

                    {/* Links */}
                    <div className="flex flex-wrap gap-2 text-sm md:justify-end">
                      <a href={`/${r.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-zinc-900 px-3 py-1.5 font-medium text-white hover:bg-zinc-700">
                        Page
                      </a>
                      <a href={`/ar/${r.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:border-zinc-900">
                        عربي
                      </a>
                      {r.mapsUrl ? (
                        <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:border-zinc-900">
                          Maps
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
              {rows.length ? "Nothing matches. Clear the search or filters." : "No businesses yet. They appear here as soon as the scraper saves them to Supabase."}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

function Has({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={`rounded-md px-1.5 py-0.5 ${ok ? "bg-emerald-50 text-emerald-800" : "bg-zinc-100 text-zinc-400 line-through"}`}>
      {label}
    </li>
  );
}

function Note({ tone, children }: { tone: "red" | "amber"; children: React.ReactNode }) {
  const c = tone === "red" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900";
  return <p className={`rounded-lg border px-4 py-3 text-sm ${c}`}>{children}</p>;
}
