import type { KindId } from "./categories";

/**
 * Seven page designs. restaurant, coffee-shop and general were the first
 * three; the other four are the template families from the vRB sheet:
 *   appointments  salons, barbers, clinics, fitness, pet care
 *   quote         garages, home maintenance, electronics repair
 *   events        wedding and event vendors
 *   education     tutors and courses
 */
export type TemplateId =
  | "restaurant"
  | "coffee-shop"
  | "appointments"
  | "quote"
  | "events"
  | "education"
  | "general";

export const TEMPLATE_IDS: TemplateId[] = [
  "restaurant",
  "coffee-shop",
  "appointments",
  "quote",
  "events",
  "education",
  "general",
];

/** One class on a weekly timetable (fitness studios). */
export type ClassSlot = { day: string; time: string; name: string; note?: string };

/**
 * Category-specific facts, all optional. Saved in the Supabase `attributes`
 * column as JSON, e.g. { "brands": ["Toyota", "Kia"], "emergency": true }.
 * The keys and their labels live in lib/directory.ts (ATTRS).
 */
export type Attributes = Partial<Record<string, string[] | string | number | boolean>>;

export type Offering = { name: string; description?: string; price?: string };
export type OpeningHour = { day: string; hours: string };
export type ReviewTag = { title: string; count: number };
export type ReviewsDistribution = {
  oneStar?: number;
  twoStar?: number;
  threeStar?: number;
  fourStar?: number;
  fiveStar?: number;
};

/**
 * One business, as the templates see it.
 * Only slug, business, template and kind are guaranteed. Everything else
 * can be missing, and every template must still look finished without it.
 */
export type Business = {
  slug: string;
  business: string;
  template: TemplateId;
  /** The shop category from the sheet, worked out from Google's category. */
  kind: KindId;
  category?: string;
  area?: string;
  address?: string;
  phone?: string;
  rating?: number;
  reviews?: number;
  imageUrl?: string;
  galleryUrls?: string[];
  mapsUrl?: string;
  lat?: number;
  lng?: number;
  headline?: string;
  about?: string;
  editorialSummary?: string;
  offerings?: Offering[];
  openingHours?: OpeningHour[];
  openingHoursToday?: OpeningHour;
  highlights?: string[];
  reviewTags?: ReviewTag[];
  reviewsDistribution?: ReviewsDistribution;

  /* Directory fields (setup/04-directory-migration.sql). All optional:
     a section or filter only appears once some business has the data. */
  /** 1 to 4, shown as $ to $$$$. Budget filter. */
  priceLevel?: number;
  /** Name, location and phone checked by a person. */
  verified?: boolean;
  attributes?: Attributes;
  schedule?: ClassSlot[];
  website?: string;
  menuUrl?: string;
  bookingUrl?: string;
  /** When the rating and reviews were last copied from Google. */
  reviewsUpdatedAt?: string;
};
