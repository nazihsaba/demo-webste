import type { KindId } from "./categories";

/**
 * One page design per row of the vRB sheet ("Category Templates"),
 * plus general for anything that matches none of them. Restaurants and
 * cafés share a row but get two looks.
 */
export type TemplateId =
  | "beauty"
  | "auto"
  | "home"
  | "clinic"
  | "restaurant"
  | "coffee-shop"
  | "fitness"
  | "pet"
  | "events"
  | "education"
  | "repair"
  | "general";

export const TEMPLATE_IDS: TemplateId[] = [
  "beauty",
  "auto",
  "home",
  "clinic",
  "restaurant",
  "coffee-shop",
  "fitness",
  "pet",
  "events",
  "education",
  "repair",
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
