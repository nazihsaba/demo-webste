import { ATTRS, CAPACITY_BUCKETS, categoryOf, factValues, score, slugify, type AttrKey, type FamilyId } from "./directory";
import { normalizeWeek } from "./hours";
import { t, type Lang } from "./i18n";
import type { Business, OpeningHour } from "./types";
import { splitName } from "./view";

/**
 * One business as a listing card sees it: small, already translated, and
 * safe to send to the browser (the filters run there, so filtering is
 * instant and costs no database queries).
 */
export type Card = {
  slug: string;
  name: string;
  /** The other spelling of the name (Latin on Arabic pages and vice versa). */
  altName?: string;
  family?: FamilyId;
  categorySlug?: string;
  categoryName: string;
  /** Google's own category, e.g. "Hair salon". */
  label?: string;
  area?: string;
  areaSlug?: string;
  rating?: number;
  reviews?: number;
  score: number;
  image?: string;
  photos: string[];
  price?: number;
  verified: boolean;
  lat?: number;
  lng?: number;
  week?: OpeningHour[];
  /** First service and its price, for the card's "from $X" line. */
  service?: string;
  fromPrice?: string;
  /** First credential, for tutor and clinic cards. */
  credential?: string;
  /** Values per fact, for the filters. Lower-cased keys are the fact keys. */
  facets: Partial<Record<AttrKey | "capacity_bucket", string[]>>;
  /** Everything a search can match, lower-case, both languages where known. */
  haystack: string;
};

export function toCard(b: Business, lang: Lang): Card {
  const cat = categoryOf(b);
  const split = splitName(b.business);
  const name = lang === "ar" && split.secondary ? split.secondary : split.primary;
  const altName = lang === "ar" && split.secondary ? split.primary : split.secondary;

  const facets: Card["facets"] = {};
  for (const key of Object.keys(ATTRS) as AttrKey[]) {
    const values = factValues(b, key);
    if (values.length) facets[key] = values;
  }
  const capacity = Number(facets.capacity?.[0]);
  if (capacity > 0) facets.capacity_bucket = CAPACITY_BUCKETS.filter((c) => capacity > c.min && capacity <= c.max).map((c) => c.id);

  const first = (b.offerings ?? []).find((o) => o?.name);
  const priced = (b.offerings ?? []).find((o) => o?.price);
  const photos = Array.from(new Set([b.imageUrl, ...(b.galleryUrls ?? [])].filter(Boolean))) as string[];

  const words = [
    b.business,
    b.category,
    b.area,
    cat?.name.en,
    cat?.name.ar,
    ...(b.offerings ?? []).map((o) => `${o.name} ${o.description ?? ""}`),
    ...Object.values(facets).flat(),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  // Arabic searches for "قص شعر" should find a salon whose data says "Haircut".
  const arabic = (cat?.quickPicks ?? []).filter((p) => matches(words, p.en)).map((p) => p.ar);

  return {
    slug: b.slug,
    name,
    altName,
    family: cat?.family,
    categorySlug: cat?.slug,
    categoryName: cat ? cat.name[lang] : t(lang).allCategories,
    label: b.category,
    area: b.area,
    areaSlug: b.area ? slugify(b.area) : undefined,
    rating: b.rating,
    reviews: b.reviews,
    score: score(b),
    image: photos[0],
    photos: photos.slice(0, 4),
    price: b.priceLevel,
    verified: Boolean(b.verified),
    lat: b.lat,
    lng: b.lng,
    week: normalizeWeek(b.openingHours),
    service: first?.name,
    fromPrice: priced?.price,
    credential: factValues(b, "qualifications")[0],
    facets,
    haystack: `${words} ${arabic.join(" ")}`.toLowerCase(),
  };
}

/** "brakes" finds "Brake pads"; every word of the query must appear. */
export function matches(haystack: string, query: string): boolean {
  const words = query
    .toLowerCase()
    .split(/[\s,]+/)
    .map((w) => w.replace(/(es|s)$/, ""))
    .filter((w) => w.length >= 2);
  return words.every((w) => haystack.includes(w));
}
