import type { L } from "./i18n";

/**
 * The directory's own name and country. Change these in one place.
 * NEXT_PUBLIC_SITE_NAME / NEXT_PUBLIC_SITE_NAME_AR override them on Vercel.
 */
export const SITE = {
  name: {
    en: process.env.NEXT_PUBLIC_SITE_NAME || "Dalil",
    ar: process.env.NEXT_PUBLIC_SITE_NAME_AR || "دليل",
  } satisfies L,
  /** First part of every directory URL: /lb/beirut/beauty-salons */
  country: "lb",
};

/**
 * Search engines stay out until you switch this on (ALLOW_INDEXING=1 on
 * Vercel). These pages describe real businesses that didn't ask to be
 * listed, so it's a decision for you to make, not a default.
 */
export const allowIndexing = process.env.ALLOW_INDEXING === "1" || process.env.ALLOW_INDEXING === "true";
