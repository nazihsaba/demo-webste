import type { View } from "@/lib/view";

export type FactsClasses = {
  /** The section around everything. */
  section: string;
  heading: string;
  card: string;
  label: string;
  chip: string;
  link: string;
  accent: string;
};

/**
 * The category's own facts, from the sheet column "Individual business
 * page": supported brands for a garage, credentials and languages for a
 * clinic, class schedule and memberships for a studio, and so on. Plus the
 * "verified" mark and the business's own links. Renders nothing when the
 * business has none of it, so pages never show empty boxes.
 */
export function Facts({ v, classes, title }: { v: View; classes: FactsClasses; title?: string }) {
  const d = v.t;
  const quals = v.facts.find((f) => f.key === "qualifications");
  const rest = v.facts.filter((f) => f.key !== "qualifications");
  const fitness = v.category?.slug === "fitness";
  const links = [
    v.links.menu ? { href: v.links.menu, label: d.seeMenu, lead: "menu" } : null,
    v.links.booking ? { href: v.links.booking, label: fitness ? d.seeMemberships : d.bookOnline, lead: "booking" } : null,
    v.links.website ? { href: v.links.website, label: d.website, lead: "website" } : null,
  ].filter(Boolean) as { href: string; label: string; lead: string }[];

  if (!v.facts.length && !v.verified && !links.length && !v.schedule.length && !v.price) return null;

  // Timetable grouped by day, days in the order they were given.
  const days = [...new Set(v.schedule.map((c) => c.day))];

  return (
    <section className={classes.section} aria-labelledby="details">
      <h2 id="details" className={classes.heading}>
        {title ?? d.details}
      </h2>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {v.verified || quals ? (
          <div className={`${classes.card} space-y-5`}>
            {v.verified ? (
              <div className="flex items-start gap-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${classes.accent}`} aria-hidden="true">
                  ✓
                </span>
                <div>
                  <p className="font-semibold">{d.verifiedContact}</p>
                  <p className={`mt-0.5 text-sm ${classes.label}`}>{d.verifiedNote}</p>
                </div>
              </div>
            ) : null}
            {quals ? (
              <div>
                <p className={`text-sm ${classes.label}`}>{d.credentials}</p>
                <ul className="mt-2 space-y-1.5">
                  {quals.values.map((q) => (
                    <li key={q} className="flex gap-2.5">
                      <span aria-hidden="true">•</span>
                      <span dir="auto">{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {rest.length || v.price ? (
          <dl className={`${classes.card} space-y-4`}>
            {v.price ? (
              <div>
                <dt className={`text-sm ${classes.label}`}>{d.priceRange}</dt>
                <dd className="mt-1 font-semibold tracking-wider">{v.price}</dd>
              </div>
            ) : null}
            {rest.map((f) => (
              <div key={f.key}>
                {f.flag ? (
                  <dd className="flex items-center gap-2 font-medium">
                    <span className={`grid size-5 place-items-center rounded-full text-[0.65rem] font-bold ${classes.accent}`} aria-hidden="true">
                      ✓
                    </span>
                    {f.label}
                  </dd>
                ) : (
                  <>
                    <dt className={`text-sm ${classes.label}`}>{f.label}</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">
                      {f.values.map((val) => (
                        <span key={val} dir="auto" className={classes.chip}>
                          {val}
                        </span>
                      ))}
                    </dd>
                  </>
                )}
              </div>
            ))}
          </dl>
        ) : null}

        {days.length ? (
          <div className={`${classes.card} md:col-span-2`}>
            <p className="font-semibold">{d.classSchedule}</p>
            <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {days.map((day) => (
                <div key={day}>
                  <p className={`text-sm ${classes.label}`}>{day}</p>
                  <ul className="mt-1.5 space-y-1">
                    {v.schedule
                      .filter((c) => c.day === day)
                      .map((c) => (
                        <li key={`${c.time}-${c.name}`} className="flex gap-3">
                          <span className="w-24 shrink-0 tabular-nums">{c.time}</span>
                          <span dir="auto">
                            {c.name}
                            {c.note ? <span className={`ms-2 text-sm ${classes.label}`}>{c.note}</span> : null}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {links.length ? (
        <div className="mt-6 flex flex-wrap gap-3">
          {links.map((l) => (
            <a key={l.lead} href={l.href} target="_blank" rel="noopener noreferrer" data-lead={l.lead} className={classes.link}>
              {l.label}
            </a>
          ))}
        </div>
      ) : null}
    </section>
  );
}
