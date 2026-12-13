import Image from "next/image";
import Link from "next/link";
import { OpenStatus } from "@/components/site/open-status";
import type { Card } from "@/lib/cards";
import type { FamilyId } from "@/lib/directory";
import { href, t, type Lang } from "@/lib/i18n";
import { canResize } from "@/lib/image";

/**
 * Listing cards, one look per family (sheet "Reusable Directory Themes",
 * column "Listing card"):
 *   appointments  image, score, service, price, distance
 *   quote         specialty, area, verified status
 *   food          cuisine, price band, hours, review score
 *   events        portfolio image, category, area
 *   education     subject, credentials, rate
 */

function Thumb({ card, sizes, className }: { card: Card; sizes: string; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-[var(--soft)] ${className}`}>
      {card.image ? (
        <Image src={card.image} alt="" fill sizes={sizes} unoptimized={!canResize(card.image)} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-4xl font-semibold text-[var(--accent)]/30" aria-hidden="true">
          {card.name.match(/\p{L}/u)?.[0] ?? ""}
        </span>
      )}
    </div>
  );
}

function Score({ card, lang, className = "" }: { card: Card; lang: Lang; className?: string }) {
  if (card.rating === undefined) return null;
  return (
    <span className={`inline-flex items-center gap-1 tabular-nums ${className}`}>
      <span className="text-[#e0a526]" aria-hidden="true">★</span>
      <span className="font-semibold">{card.rating.toFixed(1)}</span>
      {card.reviews ? <span className="opacity-60">({card.reviews})</span> : null}
      <span className="sr-only">{t(lang).outOf5(card.rating.toFixed(1))}</span>
    </span>
  );
}

const Verified = ({ lang }: { lang: Lang }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-xs font-medium text-emerald-700">
    <span aria-hidden="true">✓</span>
    {t(lang).verified}
  </span>
);

/** "$25" -> "from $25"; a price that already says "from" is left alone. */
const fromText = (price: string, lang: Lang) => (/^(from|starting|ابتداء|من)(\s|$)/i.test(price.trim()) ? price : t(lang).from(price));

const priceBand = (n?: number) => (n ? "$".repeat(Math.min(4, Math.max(1, Math.round(n)))) : undefined);

export function ListingCard({ card, lang, distanceKm, family }: { card: Card; lang: Lang; distanceKm?: number; family?: FamilyId }) {
  const d = t(lang);
  const link = href(lang, `/${card.slug}`);
  const fam = family ?? card.family ?? "appointments";
  const distance = distanceKm !== undefined ? d.kmAway(distanceKm < 10 ? distanceKm.toFixed(1) : String(Math.round(distanceKm))) : undefined;
  const sub = [card.label, card.area].filter(Boolean).join(" · ");
  const title = (
    <h3 dir="auto" className="truncate font-semibold">
      {card.name}
    </h3>
  );
  const box = "group block h-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-2)] transition-shadow hover:shadow-[0_12px_36px_-16px_rgb(20_22_27/0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

  if (fam === "quote") {
    return (
      <Link href={link} className={`${box} flex items-center gap-4 p-3 pe-5`}>
        <Thumb card={card} sizes="80px" className="size-20 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {title}
            {card.verified ? <Verified lang={lang} /> : null}
          </div>
          <p dir="auto" className="mt-0.5 truncate text-sm text-[var(--muted)]">{card.facets.repair_types?.[0] ?? card.facets.trades?.[0] ?? card.label}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-[var(--muted)]">
            {card.area ? <span>{card.area}</span> : null}
            <Score card={card} lang={lang} className="text-[var(--ink)]" />
            {distance ? <span>{distance}</span> : null}
          </p>
        </div>
      </Link>
    );
  }

  if (fam === "events") {
    return (
      <Link href={link} className={`${box} relative`}>
        <Thumb card={card} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/5]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16 text-white">
          {title}
          <p className="mt-1 text-sm text-white/80">{[card.facets.vendor_types?.[0] ?? card.label, card.area].filter(Boolean).join(" · ")}</p>
          <Score card={card} lang={lang} className="mt-1 text-sm" />
        </div>
      </Link>
    );
  }

  if (fam === "education") {
    const subjects = card.facets.subjects?.slice(0, 3) ?? [];
    return (
      <Link href={link} className={`${box} flex flex-col p-5`}>
        <div className="flex items-center gap-4">
          <Thumb card={card} sizes="64px" className="size-16 shrink-0 rounded-full" />
          <div className="min-w-0">
            {title}
            <p className="truncate text-sm text-[var(--muted)]">{sub}</p>
          </div>
        </div>
        {subjects.length ? (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {subjects.map((s) => (
              <li key={s} dir="auto" className="rounded-md bg-[var(--soft)] px-2.5 py-1 text-xs font-medium">{s}</li>
            ))}
          </ul>
        ) : null}
        {card.credential ? (
          <p dir="auto" className="mt-3 line-clamp-1 text-sm">
            <span className="text-[var(--muted)]">{d.credentials}: </span>
            {card.credential}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm">
          <Score card={card} lang={lang} />
          {card.fromPrice ? <span className="font-semibold">{fromText(card.fromPrice, lang)}</span> : distance ? <span className="text-[var(--muted)]">{distance}</span> : null}
        </div>
      </Link>
    );
  }

  if (fam === "food") {
    const cuisine = card.facets.cuisine?.[0] ?? card.label;
    return (
      <Link href={link} className={box}>
        <Thumb card={card} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" />
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            {title}
            {card.rating !== undefined ? (
              <span className="shrink-0 rounded-lg bg-[var(--accent)] px-2 py-0.5 text-sm font-semibold text-[var(--accent-ink)] tabular-nums">{card.rating.toFixed(1)}</span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-sm text-[var(--muted)]">
            {[cuisine, priceBand(card.price), card.area].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-2 flex items-center justify-between gap-3 text-sm text-[var(--muted)]">
            <OpenStatus week={card.week} lang={lang} />
            {card.reviews ? <span>{d.reviewsCount(card.reviews)}</span> : null}
          </div>
        </div>
      </Link>
    );
  }

  // appointments (and the default)
  return (
    <Link href={link} className={box}>
      <Thumb card={card} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3]" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          {title}
          <Score card={card} lang={lang} className="shrink-0 text-sm" />
        </div>
        <p dir="auto" className="mt-0.5 truncate text-sm text-[var(--muted)]">{sub}</p>
        {card.service || card.fromPrice || distance || card.verified ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-sm">
            <span dir="auto" className="min-w-0 truncate">{card.service}</span>
            <span className="flex shrink-0 items-center gap-2 text-[var(--muted)]">
              {card.fromPrice ? <span className="font-semibold text-[var(--ink)]">{fromText(card.fromPrice, lang)}</span> : priceBand(card.price)}
              {distance ? <span>{distance}</span> : null}
              {card.verified ? <Verified lang={lang} /> : null}
            </span>
          </div>
        ) : null}
      </div>
    </Link>
  );
}
