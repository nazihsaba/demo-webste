import { kindById, localizeKind } from "./categories";
import { ATTRS, attrLabel, categoryOf, factValues, paths, slugify, type AttrKey } from "./directory";
import { collapseWeek, normalizeWeek, tidyHours } from "./hours";
import { dayName, hoursText, t, type Lang } from "./i18n";
import type { Business, OpeningHour, ReviewTag } from "./types";

/**
 * Everything the templates display, worked out once from the raw business.
 * Templates stay pure layout: no parsing, no fallbacks, no guessing.
 */
export type View = ReturnType<typeof buildView>;

/**
 * Lebanese numbers, stored as digits with 961 in front.
 * Mobiles (3, 70, 71, 76, 78, 79, 81) are on WhatsApp. Landlines are not,
 * so a landline gets a call button instead of a WhatsApp link that fails.
 */
export function describePhone(raw?: string) {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return null;
  const local = digits.startsWith("961") ? digits.slice(3) : digits.replace(/^0+/, "");
  const full = `961${local}`;
  const isMobile = /^(3\d{6}|7[016789]\d{6}|81\d{6})$/.test(local);
  const display =
    local.length === 8
      ? `+961 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`
      : local.length === 7
        ? `+961 ${local[0]} ${local.slice(1, 4)} ${local.slice(4)}`
        : `+${full}`;
  return { full, display, isMobile };
}

function article(word: string) {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function listJoin(items: string[], lang: Lang) {
  if (items.length <= 1) return items.join("");
  const and = t(lang).and;
  return lang === "ar"
    ? `${items.slice(0, -1).join("، ")} ${and}${items[items.length - 1]}`
    : `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/** Owner summaries can run long. Keep whole sentences, stop around 420 characters. */
function trimSummary(text?: string) {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 420) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+/g) ?? [clean];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > 420) break;
    out += s;
  }
  return (out || clean.slice(0, 420)).trim();
}

/** When nobody has written anything yet, say only what the data proves. */
function generatedAbout(b: Business, name: string, mentions: ReviewTag[], lang: Lang, catName?: string) {
  const d = t(lang);
  const parts: string[] = [];
  const cat = lang === "ar" ? catName : b.category?.toLowerCase();
  if (cat) parts.push(d.aboutIs(name, article(cat), cat, b.area));
  else parts.push(d.aboutWelcome(name));

  if (b.rating && b.reviews) parts.push(d.aboutRated(b.rating.toFixed(1), b.reviews));

  if (mentions.length >= 2) parts.push(d.aboutMentions(listJoin(mentions.slice(0, 3).map((m) => m.title), lang)));

  return parts.join(" ");
}

/**
 * Photos for a 3-column grid with no hole at the end: 5 photos -> the
 * first one goes double width; 4 -> the last one is left out.
 */
export function gridPhotos(photos: string[]): { src: string; wide: boolean }[] {
  const list = photos.slice(0, 6);
  const keep = list.length > 3 && list.length % 3 === 1 ? list.slice(0, -1) : list;
  return keep.map((src, i) => ({ src, wide: i === 0 && keep.length % 3 === 2 }));
}

/** Arabic, Hebrew and similar scripts render right to left. */
export const hasRtl = (text: string) => /[\u0590-\u08FF]/.test(text);

/**
 * "Ahwet el Mina - قهوة الميناء" -> primary "Ahwet el Mina", secondary Arabic.
 * Works in either order. Names without a second script stay whole.
 */
export function splitName(name: string): { primary: string; secondary?: string } {
  const parts = name.split(/\s+[-–|]\s+/);
  if (parts.length === 2) {
    const [a, c] = parts.map((x) => x.trim());
    if (!hasRtl(a) && hasRtl(c)) return { primary: a, secondary: c };
    if (hasRtl(a) && !hasRtl(c)) return { primary: c, secondary: a };
  }
  return { primary: name };
}

/** "2026-11-20T..." -> "20 November 2026" / "20 تشرين الثاني 2026" */
function formatDate(iso: string | undefined, lang: Lang) {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

export type Fact = { key: AttrKey; label: string; values: string[]; flag: boolean };

export function buildView(b: Business, lang: Lang = "en") {
  const d = t(lang);
  const split = splitName(b.business);
  // On Arabic pages, an Arabic name leads when the business has one.
  const name =
    lang === "ar" && split.secondary ? { primary: split.secondary, secondary: split.primary } : split;
  const photos = Array.from(new Set([b.imageUrl, ...(b.galleryUrls ?? [])].filter(Boolean))) as string[];
  const category = categoryOf(b);

  const phone = describePhone(b.phone);
  // Button words come from the shop category: "Request a quote" for a
  // garage, "Book on WhatsApp" for a salon. See lib/categories.ts.
  const kind = localizeKind(kindById(b.kind), lang);
  const text = kind.cta;
  const greeting = text.message.replace("{name}", name.primary);
  const message = encodeURIComponent(greeting);

  const cta = phone
    ? phone.isMobile
      ? { kind: "whatsapp" as const, href: `https://wa.me/${phone.full}?text=${message}`, label: text.whatsapp }
      : { kind: "call" as const, href: `tel:+${phone.full}`, label: text.call }
    : null;

  const week = normalizeWeek(b.openingHours);
  const today: OpeningHour | undefined = b.openingHoursToday
    ? { day: b.openingHoursToday.day, hours: tidyHours(b.openingHoursToday.hours) }
    : undefined;
  const hoursRows = week
    ? collapseWeek(week, lang)
    : today
      ? [{ label: dayName(today.day, lang), hours: hoursText(today.hours, lang) }]
      : [];
  const weekRows = (week ?? []).map((w) => ({
    day: dayName(w.day, lang),
    hours: hoursText(w.hours, lang),
    closed: /^closed/i.test(w.hours),
  }));

  const mentions = (b.reviewTags ?? [])
    .filter((m) => m && m.title && m.count >= 2)
    .sort((x, y) => y.count - x.count)
    .slice(0, 6);

  const directions =
    b.lat !== undefined && b.lng !== undefined
      ? `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`
      : b.mapsUrl;

  // The category's facts (sheet column "Individual business page"),
  // only the ones this business actually has.
  const facts: Fact[] = (category?.facts ?? [])
    .map((key) => {
      const values = factValues(b, key);
      const flag = ATTRS[key].type === "bool";
      return { key, label: attrLabel(key, lang), values: flag ? [] : values, flag: flag && values.length > 0 };
    })
    .filter((f) => f.flag || f.values.length);

  const schedule = (b.schedule ?? []).filter((c) => c && c.name && c.day).map((c) => ({ ...c, day: dayName(c.day, lang) }));

  const kicker =
    lang === "ar"
      ? [category?.name.ar ?? b.category, b.area].filter(Boolean).join(" · ")
      : [b.category, b.area].filter(Boolean).join(" in ");

  return {
    lang,
    t: d,
    name,
    kind,
    category,
    /** "Hi Studio Nour, I'd like to book " — start of every WhatsApp message. */
    greeting,
    hero: photos[0],
    gallery: photos.slice(1, 7),
    photoCount: photos.length,
    kicker,
    about:
      b.about ||
      trimSummary(b.editorialSummary) ||
      generatedAbout(b, name.primary, mentions, lang, category?.name.ar),
    headline: b.headline,
    phone,
    cta,
    week,
    weekRows,
    hoursRows,
    highlights: (b.highlights ?? []).filter(Boolean).slice(0, 6),
    mentions,
    offerings: (b.offerings ?? []).filter((o) => o && o.name),
    rating: typeof b.rating === "number" ? b.rating : undefined,
    reviews: typeof b.reviews === "number" ? b.reviews : undefined,
    distribution: b.reviewsDistribution,
    coords: b.lat !== undefined && b.lng !== undefined ? { lat: b.lat, lng: b.lng } : undefined,
    mapsUrl: b.mapsUrl,
    directions,
    address: b.address,
    facts,
    schedule,
    price: b.priceLevel ? d.priceBand[Math.min(4, Math.max(1, Math.round(b.priceLevel)))] : undefined,
    verified: Boolean(b.verified),
    links: { menu: b.menuUrl, booking: b.bookingUrl, website: b.website },
    reviewsUpdated: formatDate(b.reviewsUpdatedAt, lang),
    slug: b.slug,
    area: b.area,
  };
}

/** Breadcrumbs for a business page: category, then category in its city. */
export function crumbsFor(v: View): { label: string; path: string }[] {
  if (!v.category) return [];
  const name = v.category.name[v.lang];
  const crumbs = [{ label: name, path: paths.category(v.category.slug) }];
  const city = v.area ? slugify(v.area) : "";
  if (city) crumbs.push({ label: v.area!, path: paths.cityCategory(city, v.category.slug) });
  return crumbs;
}
