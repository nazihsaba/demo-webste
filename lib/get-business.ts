import { cache } from "react";
import { kindFor } from "./categories";
import { getSupabase, isSampleMode } from "./supabase";
import { sampleBusinesses } from "./sample-data";
import { TEMPLATE_IDS, type Business, type TemplateId } from "./types";

/**
 * The only file that knows where business data comes from.
 * Supabase columns are snake_case; the templates use camelCase.
 * The translation happens here, once.
 */

type Row = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
};
const arr = <T>(v: unknown): T[] | undefined => (Array.isArray(v) && v.length ? (v as T[]) : undefined);
const obj = <T>(v: unknown): T | undefined =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as T) : undefined;

/**
 * "batroun" or "BATROUN" typed into the form becomes "Batroun".
 * Mixed case someone typed on purpose ("Jal el Dib") is left alone.
 */
const titleCase = (s?: string) => {
  if (!s || (s !== s.toLowerCase() && s !== s.toUpperCase())) return s;
  return s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
};

/**
 * Which design a business gets.
 * The Google category decides first: a salon always gets the salon design,
 * even if an older n8n run saved "restaurant" for it. The template saved in
 * Supabase is only used when the category matches none of the shop kinds
 * in lib/categories.ts.
 */
export function pickTemplate(saved: unknown, category?: string): TemplateId {
  const kind = kindFor(category);
  if (kind.id !== "other") return kind.template;
  // Older rows may still say "appointments" or "quote" (the first designs).
  const legacy: Record<string, TemplateId> = { appointments: "beauty", quote: "home" };
  const id = legacy[String(saved)] ?? saved;
  return TEMPLATE_IDS.includes(id as TemplateId) ? (id as TemplateId) : kind.template;
}

export function toBusiness(row: Row): Business {
  const category = str(row.category);
  return {
    slug: String(row.slug),
    business: str(row.business) ?? "Business",
    template: pickTemplate(row.template, category),
    kind: kindFor(category).id,
    category,
    area: titleCase(str(row.area) ?? str(row.city)),
    address: str(row.address),
    phone: str(row.phone),
    rating: num(row.rating),
    reviews: num(row.reviews),
    imageUrl: str(row.image_url),
    galleryUrls: arr<string>(row.image_urls),
    mapsUrl: str(row.maps_url),
    lat: num(row.lat),
    lng: num(row.lng),
    headline: str(row.headline),
    about: str(row.about),
    editorialSummary: str(row.editorial_summary),
    offerings: arr(row.offerings),
    openingHours: arr(row.opening_hours),
    openingHoursToday: obj(row.opening_hours_today),
    highlights: arr<string>(row.highlights),
    reviewTags: arr(row.review_tags),
    reviewsDistribution: obj(row.reviews_distribution),
    priceLevel: num(row.price_level),
    verified: row.verified === true,
    attributes: obj(row.attributes),
    schedule: arr(row.schedule),
    website: str(row.website),
    menuUrl: str(row.menu_url),
    bookingUrl: str(row.booking_url),
    reviewsUpdatedAt: str(row.reviews_updated_at) ?? str(row.updated_at) ?? str(row.created_at),
  };
}

/**
 * One business by its link. Wrapped in cache() because the page, its
 * title, its tab icon and its WhatsApp card all ask for the same row:
 * this makes it one database query per visit instead of four.
 */
export const getBusiness = cache(async (slug: string): Promise<Business | null> => {
  if (isSampleMode) return sampleBusinesses.map(fromSample).find((b) => b.slug === slug) ?? null;

  const db = getSupabase();
  if (!db) return null;

  // select("*") on purpose: if a newer column hasn't been added in Supabase
  // yet, the page still works with what exists instead of failing outright.
  const { data, error } = await db.from("businesses").select("*").eq("slug", slug).maybeSingle();
  if (error) {
    console.error(`Supabase: could not load "${slug}":`, error.message);
    return null;
  }
  return data ? toBusiness(data) : null;
});

/** Samples go through the same template choice as real rows. */
function fromSample(b: Omit<Business, "kind">): Business {
  return { ...b, template: pickTemplate(b.template, b.category), kind: kindFor(b.category).id };
}

export type ListResult = { businesses: Business[]; problem?: string };

/**
 * Checklist "Business identity matching": the same shop can arrive twice
 * (two Apify runs, two spellings). Same phone number, or same name in the
 * same area, counts as one business; the copy with more reviews is kept.
 */
export function dedupe(list: Business[]): Business[] {
  const norm = (s?: string) => (s ?? "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
  const kept = new Map<string, Business>();
  const alias = new Map<string, string>();
  for (const b of list) {
    const phone = (b.phone ?? "").replace(/\D/g, "").slice(-8);
    const keys = [phone.length >= 7 ? `p:${phone}` : "", `n:${norm(b.business)}|${norm(b.area)}`].filter(Boolean);
    const existing = keys.map((k) => alias.get(k)).find(Boolean);
    const id = existing ?? b.slug;
    const prev = kept.get(id);
    if (!prev || (b.reviews ?? 0) > (prev.reviews ?? 0)) kept.set(id, b);
    for (const k of keys) alias.set(k, id);
  }
  return [...kept.values()];
}

// The light columns a listing needs. Never the raw Apify archive.
const BASE = "slug, business, template, category, area, rating, reviews, image_url, phone, lat, lng, opening_hours, offerings, created_at";
const DIRECTORY = `${BASE}, image_urls, price_level, verified, attributes, website`;

/** Every business, for the directory pages. Cached per request. */
export const getAllBusinesses = cache(async (): Promise<ListResult> => {
  if (isSampleMode) return { businesses: dedupe(sampleBusinesses.map(fromSample)) };

  const db = getSupabase();
  if (!db)
    return {
      businesses: [],
      problem: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example).",
    };

  const query = (cols: string) => db.from("businesses").select(cols).order("created_at", { ascending: false }).limit(1000);

  // Before setup/04-directory-migration.sql runs, the new columns don't
  // exist and asking for them fails. Fall back to the old ones so the
  // site keeps working, just without the new filters.
  let { data, error } = await query(DIRECTORY);
  if (error) ({ data, error } = await query(BASE));
  if (error) return { businesses: [], problem: `Supabase error: ${error.message}` };
  return { businesses: dedupe(((data ?? []) as unknown as Row[]).map(toBusiness)) };
});

export async function getAllSlugs(): Promise<string[]> {
  if (isSampleMode) return sampleBusinesses.map((b) => b.slug);
  const db = getSupabase();
  if (!db) return [];
  const { data, error } = await db.from("businesses").select("slug").limit(1000);
  if (error || !data) return [];
  return data.map((r) => String(r.slug));
}

/* ------------------------------------------------------------------ */
/* Admin                                                                */
/* ------------------------------------------------------------------ */

// Everything a page shows, minus the raw Apify archive.
const ADMIN = `${DIRECTORY}, address, maps_url, headline, about, editorial_summary, highlights, review_tags, schedule, menu_url, booking_url`;

export type AdminData = {
  /** Every row, duplicates included. */
  businesses: Business[];
  /** slug -> slug of the copy that is kept, for rows that are duplicates. */
  duplicateOf: Record<string, string>;
  /** slug -> taps per action. Only when SUPABASE_SERVICE_ROLE_KEY is set. */
  leads?: Record<string, Record<string, number>>;
  createdAt: Record<string, string>;
  problem?: string;
};

/** Every business for the admin page, with duplicates marked, not hidden. */
export async function getAdminData(): Promise<AdminData> {
  let rows: Row[] = [];
  let problem: string | undefined;

  if (isSampleMode) {
    rows = [];
  } else {
    const db = getSupabase();
    if (!db) problem = "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see .env.example).";
    else {
      const query = (cols: string) => db.from("businesses").select(cols).order("created_at", { ascending: false }).limit(5000);
      let { data, error } = await query(ADMIN);
      if (error) ({ data, error } = await query("*"));
      if (error) problem = `Supabase error: ${error.message}`;
      rows = (data ?? []) as unknown as Row[];
    }
  }

  const businesses = isSampleMode ? sampleBusinesses.map(fromSample) : rows.map(toBusiness);
  const createdAt = Object.fromEntries(rows.filter((r) => r.created_at).map((r) => [String(r.slug), String(r.created_at)]));

  // Same matching as the public pages: same phone, or same name + area.
  const kept = new Set(dedupe(businesses).map((b) => b.slug));
  const norm = (s?: string) => (s ?? "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
  const keyOf = (b: Business) => {
    const phone = (b.phone ?? "").replace(/\D/g, "").slice(-8);
    return [phone.length >= 7 ? `p:${phone}` : "", `n:${norm(b.business)}|${norm(b.area)}`].filter(Boolean);
  };
  const owner = new Map<string, string>();
  for (const b of businesses) if (kept.has(b.slug)) for (const k of keyOf(b)) owner.set(k, b.slug);
  const duplicateOf: Record<string, string> = {};
  for (const b of businesses) {
    if (kept.has(b.slug)) continue;
    const to = keyOf(b).map((k) => owner.get(k)).find(Boolean);
    if (to) duplicateOf[b.slug] = to;
  }

  return { businesses, duplicateOf, leads: await getLeadCounts(), createdAt, problem };
}

/**
 * Lead counts per business. The leads table can't be read with the public
 * key (on purpose), so this needs SUPABASE_SERVICE_ROLE_KEY, which stays
 * on the server and is never sent to a browser.
 */
async function getLeadCounts(): Promise<AdminData["leads"]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUB_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (isSampleMode || !url || !key) return undefined;
  const { createClient } = await import("@supabase/supabase-js");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await db.from("leads").select("slug, action").limit(50000);
  if (error) {
    console.warn("Leads not read:", error.message);
    return undefined;
  }
  const out: Record<string, Record<string, number>> = {};
  for (const r of data ?? []) {
    const row = (out[r.slug] ??= {});
    row[r.action] = (row[r.action] ?? 0) + 1;
  }
  return out;
}

/** The sample business for one template, so every design can be previewed. */
export function sampleFor(template: TemplateId): Business | undefined {
  return sampleBusinesses.map(fromSample).find((b) => b.template === template);
}
