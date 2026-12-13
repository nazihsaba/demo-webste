import { RatingBreakdown } from "@/components/site/rating-breakdown";
import { Stars } from "@/components/site/stars";
import type { View } from "@/lib/view";

/**
 * Small pieces the newer templates share. Each takes its colours and
 * shapes as classes, so the pages still look like five different shops.
 */

/** Rating, star bars and "what people mention". Nothing when there is no rating. */
export function Reviews({
  v,
  heading,
  c,
}: {
  v: View;
  heading: string;
  c: { wrap: string; card: string; title: string; number: string; star: string; muted: string; bar: string; track: string; chip: string };
}) {
  if (v.rating === undefined || (!v.distribution && !v.mentions.length)) return null;
  const d = v.t;
  return (
    <section className={c.wrap} aria-labelledby="reviews">
      <h2 id="reviews" className={c.title}>
        {heading}
      </h2>
      <div className={`mt-6 grid gap-4 ${v.mentions.length ? "md:grid-cols-[0.85fr_1.15fr]" : ""}`}>
        <div className={c.card}>
          <p className={c.number}>{v.rating.toFixed(1)}</p>
          <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className={`mt-1 text-lg ${c.star}`} />
          {v.reviews ? <p className={`mt-1.5 text-sm ${c.muted}`}>{d.reviewsOnGoogle(v.reviews)}</p> : null}
          {v.distribution ? (
            <div className="mt-6 max-w-sm">
              <RatingBreakdown distribution={v.distribution} barClass={c.bar} trackClass={c.track} labelClass={c.muted} />
            </div>
          ) : null}
        </div>
        {v.mentions.length ? (
          <div className={c.card}>
            <p className="font-semibold">{v.kind.mentions}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {v.mentions.map((m) => (
                <li key={m.title} className={c.chip}>
                  <span className="capitalize">{m.title}</span>
                  <span className={`ms-2 tabular-nums ${c.muted}`}>{m.count}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Opening hours as label / hours rows, or the "call ahead" line. */
export function HoursRows({ v, row, muted, empty }: { v: View; row: string; muted: string; empty?: string }) {
  if (!v.hoursRows.length) return <p className={muted}>{empty ?? v.t.callAhead}</p>;
  return (
    <dl className="space-y-2.5">
      {v.hoursRows.map((h) => (
        <div key={h.label} className={`flex justify-between gap-6 ${row}`}>
          <dt className={muted}>{h.label}</dt>
          <dd className="font-medium">{h.hours}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Address, phone and directions. */
export function Contact({ v, phone, link }: { v: View; phone: string; link: string }) {
  const d = v.t;
  return (
    <div className="space-y-1.5">
      {v.address ? <p className="leading-relaxed opacity-75">{v.address}</p> : null}
      {v.phone ? (
        <a href={`tel:+${v.phone.full}`} data-lead="call" className={`block ${phone}`}>
          {v.phone.display}
        </a>
      ) : null}
      {v.directions ? (
        <a href={v.directions} data-lead="directions" target="_blank" rel="noopener noreferrer" className={`inline-block pt-2 ${link}`}>
          {d.getDirections}
        </a>
      ) : null}
    </div>
  );
}

/** First letter of the name, for when there is no photo. */
export const initial = (v: View) => v.name.primary.match(/\p{L}/u)?.[0] ?? "";
