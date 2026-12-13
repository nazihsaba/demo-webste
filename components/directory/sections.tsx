import Image from "next/image";
import Link from "next/link";
import { MapEmbed } from "@/components/site/map-embed";
import { SiteHeader, type Crumb } from "@/components/site/site-header";
import type { Card } from "@/lib/cards";
import { CATEGORIES, paths, type Category, type City, type FamilyId } from "@/lib/directory";
import { href, t, type Lang, type L } from "@/lib/i18n";
import { canResize } from "@/lib/image";
import { SITE } from "@/lib/site";
import { ListingCard } from "./listing-card";

/** Page frame for every directory page: header, content, footer. */
export function DirectoryShell({
  lang,
  path,
  crumbs,
  family,
  children,
}: {
  lang: Lang;
  path: string;
  crumbs?: Crumb[];
  family?: string;
  children: React.ReactNode;
}) {
  const d = t(lang);
  return (
    <div className={`t-dir ${family ? `fam-${family}` : ""} font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased`}>
      <SiteHeader lang={lang} path={path} crumbs={crumbs} className="border-b border-[var(--line)] bg-[var(--bg-2)] text-[var(--ink)]" />
      <main id="main">{children}</main>
      <footer className="mt-24 border-t border-[var(--line)] bg-[var(--bg-2)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-display text-xl font-semibold">{SITE.name[lang]}</p>
            <p className="mt-2 max-w-xs text-sm text-[var(--muted)]">{d.tagline}</p>
          </div>
          <nav aria-label={d.categories}>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={href(lang, paths.category(c.slug))} className="text-[var(--muted)] hover:text-[var(--ink)]">
                    {c.name[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="border-t border-[var(--line)] px-6 py-6 text-center text-xs text-[var(--muted)]">
          {d.sourceLine}. {d.mentionsSource}
        </p>
      </footer>
    </div>
  );
}

/** Title, one line, and the search box with a location picker. */
export function SearchHero({
  lang,
  title,
  intro,
  cities,
  category,
  area,
  compact = false,
  form = true,
}: {
  lang: Lang;
  title: string;
  intro?: string;
  cities: City[];
  category?: string;
  area?: string;
  compact?: boolean;
  /** Category and city pages have their own search box in the list. */
  form?: boolean;
}) {
  const d = t(lang);
  return (
    <section className={`border-b border-[var(--line)] bg-[var(--hero)] ${compact ? "py-10 sm:py-14" : "py-14 sm:py-24"}`}>
      <div className="mx-auto max-w-6xl px-6">
        <h1 className={`font-display max-w-3xl font-semibold tracking-tight text-balance ${compact ? "text-[clamp(2rem,5vw,3.25rem)] leading-[1.05]" : "text-[clamp(2.4rem,6.5vw,4.5rem)] leading-[1]"}`}>
          {title}
        </h1>
        {intro ? <p className="mt-4 max-w-2xl text-lg text-[var(--muted)] text-pretty">{intro}</p> : null}
        {form ? (
        <form action={href(lang, "/search")} method="get" role="search" className="mt-8 flex max-w-3xl flex-col gap-2 rounded-3xl bg-[var(--bg-2)] p-2 shadow-[0_18px_50px_-24px_rgb(20_22_27/0.35)] sm:flex-row sm:rounded-full">
          <input
            name="q"
            type="search"
            placeholder={d.searchPlaceholder}
            aria-label={d.search}
            className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3 outline-none placeholder:text-[var(--muted)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
          />
          {category ? <input type="hidden" name="category" value={category} /> : null}
          {area ? (
            <input type="hidden" name="area" value={area} />
          ) : cities.length ? (
            <select name="area" aria-label={d.location} defaultValue="" className="rounded-full bg-[var(--soft)] px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:max-w-[13rem]">
              <option value="">{d.allAreas}</option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : null}
          <button type="submit" className="rounded-full bg-[var(--accent)] px-7 py-3 font-semibold text-[var(--accent-ink)] hover:brightness-110">
            {d.search}
          </button>
        </form>
        ) : null}
      </div>
    </section>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{children}</h2>
      {action}
    </div>
  );
}

/** The ten categories as photo tiles, with how many places each has. */
export function CategoryTiles({
  lang,
  counts,
  photos,
  city,
}: {
  lang: Lang;
  counts: Record<string, number>;
  photos: Record<string, string | undefined>;
  city?: City;
}) {
  const d = t(lang);
  const list = city ? CATEGORIES.filter((c) => counts[c.slug]) : CATEGORIES;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {list.map((c) => {
        const photo = photos[c.slug];
        const path = city ? paths.cityCategory(city.slug, c.slug) : paths.category(c.slug);
        return (
          <li key={c.slug}>
            <Link href={href(lang, path)} className={`fam-${c.family} group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-[var(--accent)] p-4 text-white`}>
              {photo ? (
                <Image src={photo} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" unoptimized={!canResize(photo)} className="object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : null}
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/0" />
              <span className="relative font-semibold leading-tight text-balance">{c.name[lang]}</span>
              <span className="relative mt-1 text-sm text-white/75">{d.placesCount(counts[c.slug] ?? 0)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** A short row of cards: top rated, popular providers, featured vendors... */
export function CardRow({ cards, lang, columns = 4, family }: { cards: Card[]; lang: Lang; columns?: 2 | 3 | 4; family?: FamilyId }) {
  if (!cards.length) return null;
  const grid = { 2: "xl:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" }[columns];
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${grid}`}>
      {cards.map((c) => (
        <li key={c.slug} className="min-w-0">
          <ListingCard card={c} lang={lang} family={family} />
        </li>
      ))}
    </ul>
  );
}

/** Popular services, problem types, subjects: one tap runs the search. */
export function QuickPicks({ lang, picks, basePath, title }: { lang: Lang; picks: L[]; basePath: string; title: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold tracking-wide text-[var(--muted)] uppercase">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {picks.map((p) => (
          <li key={p.en}>
            <Link href={`${href(lang, basePath)}?q=${encodeURIComponent(p[lang])}`} className="inline-block rounded-full border border-[var(--line)] bg-[var(--bg-2)] px-4 py-2 text-sm font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]">
              {p[lang]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Food: cuisine tiles with a photo from a place that serves it. */
export function CuisineTiles({ lang, cards, basePath }: { lang: Lang; cards: Card[]; basePath: string }) {
  const counts = new Map<string, { count: number; photo?: string }>();
  for (const c of cards)
    for (const cuisine of c.facets.cuisine ?? []) {
      const prev = counts.get(cuisine);
      counts.set(cuisine, { count: (prev?.count ?? 0) + 1, photo: prev?.photo ?? c.image });
    }
  const tiles = [...counts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 8);
  if (!tiles.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map(([name, { count, photo }]) => (
        <li key={name}>
          <Link href={`${href(lang, basePath)}?f_cuisine=${encodeURIComponent(name.toLowerCase())}`} className="group relative flex aspect-[3/2] items-end overflow-hidden rounded-2xl bg-[var(--accent)] p-4 text-white">
            {photo ? <Image src={photo} alt="" fill sizes="(min-width: 640px) 25vw, 50vw" unoptimized={!canResize(photo)} className="object-cover transition-transform duration-500 group-hover:scale-105" /> : null}
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/0" />
            <span className="relative" dir="auto">
              <span className="block font-semibold">{name}</span>
              <span className="text-sm text-white/75">{t(lang).placesCount(count)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Food: a map of the area, with the top places listed beside it. */
export function AreaMap({ lang, cards }: { lang: Lang; cards: Card[] }) {
  const pinned = cards.filter((c) => c.lat !== undefined && c.lng !== undefined);
  if (!pinned.length) return null;
  const lat = pinned.reduce((s, c) => s + c.lat!, 0) / pinned.length;
  const lng = pinned.reduce((s, c) => s + c.lng!, 0) / pinned.length;
  return (
    <div className="grid overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-2)] md:grid-cols-[1.4fr_1fr]">
      <MapEmbed lat={lat} lng={lng} title={t(lang).onTheMap} look="plain" className="min-h-[18rem]" />
      <ol className="divide-y divide-[var(--line)]">
        {pinned.slice(0, 5).map((c, i) => (
          <li key={c.slug}>
            <Link href={href(lang, `/${c.slug}`)} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--soft)]">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate font-medium">{c.name}</span>
                <span className="block truncate text-sm text-[var(--muted)]">{c.area}</span>
              </span>
              {c.rating !== undefined ? <span className="text-sm tabular-nums">★ {c.rating.toFixed(1)}</span> : null}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Events: a wall of photos from vendors' portfolios. */
export function Inspiration({ lang, cards }: { lang: Lang; cards: Card[] }) {
  const photos = cards.flatMap((c) => c.photos.map((src) => ({ src, slug: c.slug, name: c.name }))).slice(0, 8);
  if (photos.length < 3) return null;
  return (
    <ul className="columns-2 gap-3 sm:columns-4">
      {photos.map((p, i) => (
        <li key={`${p.src}-${i}`} className="mb-3 break-inside-avoid">
          <Link href={href(lang, `/${p.slug}`)} className="group relative block overflow-hidden rounded-xl">
            <Image src={p.src} alt={p.name} width={600} height={i % 3 === 0 ? 800 : 600} sizes="(min-width: 640px) 25vw, 50vw" unoptimized={!canResize(p.src)} className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Education: in person, online, or both. */
export function LearningModes({ lang, cards, basePath }: { lang: Lang; cards: Card[]; basePath: string }) {
  const modes: { value: string; label: L; note: L }[] = [
    { value: "in person", label: { en: "In person", ar: "حضوري" }, note: { en: "At a centre or at home", ar: "في مركز أو في البيت" } },
    { value: "online", label: { en: "Online", ar: "أونلاين" }, note: { en: "From anywhere in Lebanon", ar: "من أي مكان في لبنان" } },
  ];
  const count = (v: string) => cards.filter((c) => (c.facets.formats ?? []).some((f) => f.toLowerCase() === v)).length;
  if (!modes.some((m) => count(m.value))) return null;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {modes.map((m) => (
        <li key={m.value}>
          <Link href={`${href(lang, basePath)}?f_formats=${encodeURIComponent(m.value)}`} className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-2)] p-6 hover:border-[var(--accent)]">
            <span>
              <span className="block text-lg font-semibold">{m.label[lang]}</span>
              <span className="text-sm text-[var(--muted)]">{m.note[lang]}</span>
            </span>
            <span className="text-sm font-medium text-[var(--accent)]">{t(lang).placesCount(count(m.value))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Links to every city that has places, with counts. */
export function CityLinks({ lang, cities, category }: { lang: Lang; cities: City[]; category?: Category }) {
  if (!cities.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {cities.map((c) => (
        <li key={c.slug}>
          <Link
            href={href(lang, category ? paths.cityCategory(c.slug, category.slug) : paths.city(c.slug))}
            className="inline-block rounded-full border border-[var(--line)] bg-[var(--bg-2)] px-4 py-2 text-sm hover:border-[var(--accent)]"
          >
            {c.name} <span className="text-[var(--muted)]">{c.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
