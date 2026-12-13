"use client";

import { useEffect, useMemo, useState } from "react";
import { matches, type Card } from "@/lib/cards";
import {
  ATTRS,
  CAPACITY_BUCKETS,
  CATEGORIES,
  categoryBySlug,
  filterLabel,
  type AttrKey,
  type FamilyId,
  type FilterKey,
} from "@/lib/directory";
import { isOpenNow } from "@/lib/hours";
import { t, type Lang } from "@/lib/i18n";
import { ListingCard } from "./listing-card";

/**
 * Search, filters, sorting and results for one listing page.
 * Checklist "Dynamic category/location pages": one engine, and each
 * category only says which filters it has (lib/directory.ts). A filter
 * with no data behind it is not shown at all.
 *
 * Everything runs in the browser, and the choices are written into the
 * address bar, so a filtered list can be shared as a link.
 */

type Sort = "best" | "rating" | "reviews" | "distance";
type Selected = Partial<Record<FilterKey | "capacity_bucket", string[]>>;

const GRID: Record<FamilyId, string> = {
  appointments: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
  food: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
  events: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
  education: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
  quote: "grid gap-3 xl:grid-cols-2",
};

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** The values a card has for one filter. */
function valuesFor(card: Card, key: FilterKey | "capacity_bucket"): string[] {
  switch (key) {
    case "area":
      return card.areaSlug ? [card.areaSlug] : [];
    case "price":
      return card.price ? [String(Math.round(card.price))] : [];
    case "rating":
    case "open":
      return [];
    default:
      return card.facets[key as AttrKey | "capacity_bucket"] ?? [];
  }
}

export function DirectoryList({
  cards,
  lang,
  categorySlug,
  fixedArea,
}: {
  cards: Card[];
  lang: Lang;
  /** Undefined on the search and city pages: then a category filter is shown. */
  categorySlug?: string;
  /** City pages: the area is already chosen by the URL. */
  fixedArea?: string;
}) {
  const d = t(lang);
  const category = categorySlug ? categoryBySlug(categorySlug) : undefined;
  const family: FamilyId | undefined = category?.family;

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [selected, setSelected] = useState<Selected>({});
  const [minRating, setMinRating] = useState(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("best");
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [geo, setGeo] = useState<"idle" | "busy" | "denied">("idle");
  const [panel, setPanel] = useState(false);
  const [ready, setReady] = useState(false);
  // Open-now depends on the clock, so it is only worked out in the browser.
  const [openMap, setOpenMap] = useState<Record<string, boolean | null>>({});

  // Read the starting state from the address bar once, after hydration
  // (the server has no address bar, so this can't happen during render).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const p = new URLSearchParams(location.search);
    setQ(p.get("q") ?? "");
    setCat(p.get("category") ?? "");
    setMinRating(Number(p.get("rating")) || 0);
    setOpenOnly(p.get("open") === "1");
    const s = p.get("sort") as Sort | null;
    // "Nearest" needs a fresh permission, so it is not restored from a link.
    if (s && ["best", "rating", "reviews"].includes(s)) setSort(s);
    const sel: Selected = {};
    p.forEach((value, key) => {
      if (key.startsWith("f_")) sel[key.slice(2) as FilterKey] = value.split("|").filter(Boolean);
    });
    if (!fixedArea && p.get("area")) sel.area = [p.get("area")!];
    setSelected(sel);
    setOpenMap(Object.fromEntries(cards.map((c) => [c.slug, isOpenNow(c.week)])));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [cards, fixedArea]);

  // Write it back, so the link can be shared.
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("category", cat);
    if (minRating) p.set("rating", String(minRating));
    if (openOnly) p.set("open", "1");
    if (sort !== "best") p.set("sort", sort);
    for (const [k, v] of Object.entries(selected)) if (v?.length) p.set(`f_${k}`, v.join("|"));
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }, [ready, q, cat, selected, minRating, openOnly, sort]);

  // "Nearest" asks the browser for the visitor's position, once.
  const chooseSort = (next: Sort) => {
    setSort(next);
    if (next !== "distance" || here) return;
    if (!navigator.geolocation) {
      setGeo("denied");
      setSort("best");
      return;
    }
    setGeo("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setHere({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeo("idle");
      },
      () => {
        setGeo("denied");
        setSort("best");
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const pool = useMemo(() => (cat ? cards.filter((c) => c.categorySlug === cat) : cards), [cards, cat]);

  // Which filters to offer: the category's own list, else the basics.
  const filterKeys: (FilterKey | "capacity_bucket")[] = useMemo(() => {
    const base = (category?.filters ?? ["area", "rating", "open"]) as FilterKey[];
    const withExtras = [...base, ...(base.includes("rating") ? [] : (["rating"] as FilterKey[])), ...(base.includes("open") ? [] : (["open"] as FilterKey[]))];
    return withExtras
      .filter((k) => !(k === "area" && fixedArea))
      .map((k) => (k === "capacity" ? "capacity_bucket" : k));
  }, [category, fixedArea]);

  const options = useMemo(() => {
    const out: Record<string, { value: string; label: string; count: number }[]> = {};
    for (const key of filterKeys) {
      if (key === "rating" || key === "open") continue;
      const counts = new Map<string, { label: string; count: number }>();
      for (const c of pool) {
        for (const v of valuesFor(c, key)) {
          const id = v.toLowerCase();
          const label =
            key === "area" ? c.area ?? v
            : key === "price" ? "$".repeat(Number(v))
            : key === "capacity_bucket" ? CAPACITY_BUCKETS.find((b) => b.id === v)?.label[lang] ?? v
            : ATTRS[key as AttrKey]?.type === "bool" ? d.yes
            : v;
          const prev = counts.get(id);
          counts.set(id, { label: prev?.label ?? label, count: (prev?.count ?? 0) + 1 });
        }
      }
      out[key] = [...counts.entries()]
        .map(([value, { label, count }]) => ({ value, label, count }))
        .sort((a, b) => (key === "price" ? Number(a.value) - Number(b.value) : b.count - a.count || a.label.localeCompare(b.label)))
        .slice(0, 12);
    }
    return out;
  }, [filterKeys, pool, lang, d.yes]);

  const hasRatings = pool.some((c) => c.rating !== undefined);
  const hasHours = Object.values(openMap).some((v) => v !== null);

  const results = useMemo(() => {
    const list = pool.filter((c) => {
      if (q && !matches(c.haystack, q)) return false;
      if (minRating && (c.rating ?? 0) < minRating) return false;
      if (openOnly && openMap[c.slug] !== true) return false;
      for (const [key, chosen] of Object.entries(selected)) {
        if (!chosen?.length) continue;
        const have = valuesFor(c, key as FilterKey).map((v) => v.toLowerCase());
        if (!chosen.some((v) => have.includes(v.toLowerCase()))) return false;
      }
      return true;
    });
    const dist = (c: Card) => (here && c.lat !== undefined && c.lng !== undefined ? km(here, { lat: c.lat, lng: c.lng }) : Infinity);
    const sorters: Record<Sort, (a: Card, b: Card) => number> = {
      best: (a, b) => b.score - a.score,
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0),
      reviews: (a, b) => (b.reviews ?? 0) - (a.reviews ?? 0),
      distance: (a, b) => dist(a) - dist(b),
    };
    return list.sort(sorters[sort]).map((c) => ({ card: c, km: here && Number.isFinite(dist(c)) ? dist(c) : undefined }));
  }, [pool, q, minRating, openOnly, openMap, selected, sort, here]);

  const toggle = (key: string, value: string) =>
    setSelected((s) => {
      const cur = s[key as FilterKey] ?? [];
      const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
      return { ...s, [key]: next };
    });

  const active = Object.values(selected).some((v) => v?.length) || minRating > 0 || openOnly || Boolean(q) || Boolean(cat);
  const clear = () => {
    setSelected({});
    setMinRating(0);
    setOpenOnly(false);
    setQ("");
    setCat("");
  };

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition-colors ${
      on ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : "border-[var(--line)] bg-[var(--bg-2)] hover:border-[var(--ink)]/40"
    }`;

  const categoriesHere = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of cards) if (c.categorySlug) counts.set(c.categorySlug, (counts.get(c.categorySlug) ?? 0) + 1);
    return CATEGORIES.filter((c) => counts.has(c.slug)).map((c) => ({ slug: c.slug, name: c.name[lang], count: counts.get(c.slug)! }));
  }, [cards, lang]);

  const filters = (
    <div className="space-y-7">
      {!categorySlug && categoriesHere.length > 1 ? (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">{d.categories}</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip(!cat)} onClick={() => setCat("")} aria-pressed={!cat}>
              {d.allCategories}
            </button>
            {categoriesHere.map((c) => (
              <button key={c.slug} type="button" className={chip(cat === c.slug)} onClick={() => setCat(cat === c.slug ? "" : c.slug)} aria-pressed={cat === c.slug}>
                {c.name} <span className="opacity-60">{c.count}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {filterKeys.map((key) => {
        if (key === "rating") {
          if (!hasRatings) return null;
          return (
            <fieldset key={key}>
              <legend className="mb-2.5 text-sm font-semibold">{filterLabel("rating", lang)}</legend>
              <div className="flex flex-wrap gap-2">
                {[
                  [0, d.any],
                  [4, d.rating4],
                  [4.5, d.rating45],
                ].map(([value, label]) => (
                  <button key={value} type="button" className={chip(minRating === value)} onClick={() => setMinRating(value as number)} aria-pressed={minRating === value}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          );
        }
        if (key === "open") {
          if (!hasHours) return null;
          return (
            <label key={key} className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="size-4 accent-[var(--accent)]" />
              {d.openNow}
            </label>
          );
        }
        const opts = options[key];
        if (!opts?.length) return null;
        const label = filterLabel(key === "capacity_bucket" ? "capacity" : (key as FilterKey), lang);
        return (
          <fieldset key={key}>
            <legend className="mb-2.5 text-sm font-semibold">{label}</legend>
            <div className="flex flex-wrap gap-2">
              {opts.map((o) => {
                const on = (selected[key as FilterKey] ?? []).includes(o.value);
                return (
                  <button key={o.value} type="button" dir="auto" className={chip(on)} onClick={() => toggle(key, o.value)} aria-pressed={on}>
                    {o.label} <span className="opacity-60">{o.count}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {active ? (
        <button type="button" onClick={clear} className="text-sm font-medium text-[var(--accent)] underline underline-offset-4">
          {d.clearFilters}
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      {/* Filters: a side column on wide screens, a drawer on phones */}
      <aside className={`${panel ? "block" : "hidden"} rounded-2xl border border-[var(--line)] bg-[var(--bg-2)] p-5 lg:sticky lg:top-4 lg:block lg:self-start`} aria-label={d.filters}>
        {filters}
        <button type="button" onClick={() => setPanel(false)} className="mt-6 w-full rounded-full bg-[var(--accent)] py-3 font-medium text-[var(--accent-ink)] lg:hidden">
          {d.showResults(results.length)}
        </button>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={d.searchPlaceholder}
            aria-label={d.search}
            className="min-w-0 flex-1 basis-56 rounded-full border border-[var(--line)] bg-[var(--bg-2)] px-5 py-2.5 outline-none placeholder:text-[var(--muted)] focus-visible:border-[var(--accent)]"
          />
          <button type="button" onClick={() => setPanel((v) => !v)} className="rounded-full border border-[var(--line)] bg-[var(--bg-2)] px-4 py-2.5 text-sm font-medium lg:hidden" aria-expanded={panel}>
            {d.filters}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-[var(--muted)]">{d.sortBy}</span>
            <select value={sort} onChange={(e) => chooseSort(e.target.value as Sort)} className="rounded-full border border-[var(--line)] bg-[var(--bg-2)] px-3 py-2.5 outline-none focus-visible:border-[var(--accent)]">
              <option value="best">{d.sortBest}</option>
              <option value="rating">{d.sortRating}</option>
              <option value="reviews">{d.sortReviews}</option>
              <option value="distance">{d.sortDistance}</option>
            </select>
          </label>
        </div>

        <p className="mt-4 text-sm text-[var(--muted)]" aria-live="polite">
          {geo === "busy" ? d.locating : geo === "denied" ? d.locationDenied : d.results(results.length)}
        </p>

        {results.length ? (
          <ul className={`mt-4 ${GRID[family ?? "appointments"]}`}>
            {results.map(({ card, km: dist }) => (
              <li key={card.slug} className="min-w-0">
                <ListingCard card={card} lang={lang} distanceKm={dist} family={family} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-[var(--line)] p-10 text-center text-[var(--muted)]">{d.noResults}</p>
        )}
      </div>
    </div>
  );
}
