import { LeadTracker } from "@/components/site/lead-tracker";
import { MapEmbed } from "@/components/site/map-embed";
import { OpenStatus } from "@/components/site/open-status";
import { Photo } from "@/components/site/photo";
import { SiteHeader } from "@/components/site/site-header";
import { SourceNote } from "@/components/site/source-note";
import { Stars } from "@/components/site/stars";
import { StickyCta } from "@/components/site/sticky-cta";
import { WhatsAppForm } from "@/components/site/whatsapp-form";
import { kindById, localizeKind } from "@/lib/categories";
import type { Lang } from "@/lib/i18n";
import type { Business } from "@/lib/types";
import { buildView, factOf } from "@/lib/view";
import { Contact, HoursRows, Reviews } from "./parts";

/**
 * Fitness: "the class board".
 * Sheet row 6, fitness and Pilates (reference: ClassPass): schedule,
 * facilities, trials, membership links. A dark poster page: the week's
 * classes are the centre, memberships read like price cards, and the
 * trial class has its own form.
 */
export function FitnessTemplate({ b, lang = "en" }: { b: Business; lang?: Lang }) {
  const v = buildView(b, lang);
  const d = v.t;
  const k = v.kind.form ? v.kind : localizeKind(kindById("fitness"), lang);
  const form = k.form!;
  const classes = factOf(v, "class_types");
  const amenities = factOf(v, "amenities");
  const membership = factOf(v, "membership");
  const trial = factOf(v, "trial");
  const days = [...new Set(v.schedule.map((c) => c.day))];
  const heroCta = v.cta && v.phone?.isMobile ? { ...v.cta, kind: "call" as const, href: "#trial", label: d.tryAClass } : v.cta;

  const primary =
    "rounded-full bg-[var(--accent)] px-7 py-3.5 text-center font-semibold text-[var(--accent-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";
  const h2 = "font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-none font-bold uppercase tracking-tight";
  const card = "rounded-2xl bg-[var(--bg-2)]";

  return (
    <div className="t-fit font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
      <SiteHeader lang={lang} path={`/${b.slug}`} className="border-b border-[var(--line)] text-[var(--muted)]" />
      <LeadTracker slug={b.slug} lang={lang} />

      {/* Hero: photo behind, poster type in front */}
      <header id="main" className="relative isolate overflow-hidden">
        {v.hero ? (
          <>
            <Photo src={v.hero} grade="fitness" priority sizes="100vw" className="absolute inset-0 -z-10" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/70 to-[var(--bg)]/20" />
          </>
        ) : (
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_10%,rgb(200_240_74/0.22),transparent_60%)]" />
        )}
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-14 sm:pt-28 md:pb-20">
          {trial ? (
            <p className="reveal mb-5 inline-block rounded-full bg-[var(--accent)] px-3.5 py-1 text-sm font-semibold text-[var(--accent-ink)]">{d.trialBanner}</p>
          ) : null}
          {v.kicker ? <p className="reveal text-sm font-medium tracking-wide text-[var(--muted)] uppercase">{v.kicker}</p> : null}
          <h1 className="reveal font-display mt-2 max-w-4xl text-[clamp(3.4rem,11vw,8rem)] leading-[0.85] font-bold uppercase tracking-[-0.01em] text-balance">
            {v.name.primary}
          </h1>
          {v.name.secondary ? (
            <p dir="auto" className="mt-3 text-2xl text-[var(--muted)]">
              {v.name.secondary}
            </p>
          ) : null}
          {v.headline ? <p className="mt-5 max-w-xl text-lg text-[var(--muted)] text-balance">{v.headline}</p> : null}

          {classes ? (
            <ul className="mt-7 flex flex-wrap gap-2">
              {classes.values.map((c) => (
                <li key={c} dir="auto" className="rounded-full border border-[var(--line)] bg-white/5 px-4 py-1.5 text-sm backdrop-blur">
                  {c}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="reveal-late mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            {heroCta ? (
              <a href={heroCta.href} data-lead={heroCta.href.startsWith("#") ? undefined : heroCta.kind} target={heroCta.kind === "whatsapp" ? "_blank" : undefined} rel="noopener noreferrer" className={primary}>
                {heroCta.label}
              </a>
            ) : null}
            {v.rating !== undefined ? (
              <span className="inline-flex items-center gap-2 text-sm text-[var(--muted)]">
                <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className="text-[var(--accent)]" />
                <span className="font-semibold text-[var(--ink)]">{v.rating.toFixed(1)}</span>
                {v.reviews ? <span>{d.fromReviews(v.reviews)}</span> : null}
              </span>
            ) : null}
            <OpenStatus week={v.week} lang={lang} className="text-sm text-[var(--muted)]" />
          </div>
        </div>
      </header>

      {/* The week's classes */}
      {days.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-10" aria-labelledby="timetable">
          <h2 id="timetable" className={h2}>
            {d.timetable}
          </h2>
          <div className="-mx-6 mt-6 overflow-x-auto px-6 pb-2">
            <ol className="flex min-w-max gap-3 md:grid md:min-w-0" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
              {days.map((day) => (
                <li key={day} className={`${card} w-56 p-4 md:w-auto`}>
                  <p className="font-display text-xl font-bold uppercase text-[var(--accent)]">{day}</p>
                  <ul className="mt-3 space-y-2.5">
                    {v.schedule
                      .filter((c) => c.day === day)
                      .map((c) => (
                        <li key={`${c.time}-${c.name}`} className="rounded-xl bg-[var(--soft)] p-3">
                          <p className="text-sm text-[var(--muted)] tabular-nums">{c.time}</p>
                          <p dir="auto" className="font-semibold">
                            {c.name}
                          </p>
                          {c.note ? <p className="text-sm text-[var(--muted)]">{c.note}</p> : null}
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* About and facilities */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pt-20 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className={h2}>{d.whatWeOffer}</h2>
          <p className="mt-6 text-lg leading-relaxed text-[var(--ink)]/85">{v.about}</p>
          {v.highlights.length ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {v.highlights.map((h) => (
                <li key={h} className="rounded-full bg-[var(--soft)] px-4 py-1.5 text-sm">
                  {h}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {amenities ? (
          <div className={`${card} self-start p-6`}>
            <p className="font-display text-2xl font-bold uppercase">{amenities.label}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {amenities.values.map((a) => (
                <li key={a} dir="auto" className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2 rounded-full bg-[var(--accent)]" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Memberships as price cards */}
      {v.offerings.length || membership ? (
        <section className="mx-auto max-w-6xl px-6 pt-20" aria-labelledby="memberships">
          <h2 id="memberships" className={h2}>
            {d.memberships}
          </h2>
          {v.offerings.length ? (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {v.offerings.map((item, i) => (
                <li
                  key={item.name}
                  className={`flex flex-col rounded-2xl p-6 ${i === 1 ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--bg-2)]"}`}
                >
                  <p className="font-semibold">{item.name}</p>
                  {item.description ? <p className="mt-1 text-sm opacity-70">{item.description}</p> : null}
                  {item.price ? <p className="font-display mt-6 text-5xl font-bold">{item.price}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-6 flex flex-wrap gap-2">
              {membership!.values.map((m) => (
                <li key={m} className="rounded-full bg-[var(--bg-2)] px-4 py-2">
                  {m}
                </li>
              ))}
            </ul>
          )}
          {v.links.booking || v.links.website ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {v.links.booking ? (
                <a href={v.links.booking} target="_blank" rel="noopener noreferrer" data-lead="booking" className="rounded-full border border-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]">
                  {d.seeMemberships}
                </a>
              ) : null}
              {v.links.website ? (
                <a href={v.links.website} target="_blank" rel="noopener noreferrer" data-lead="website" className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--ink)]">
                  {d.website}
                </a>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Trial class form */}
      {v.phone ? (
        <section id="trial" className="mx-auto max-w-6xl scroll-mt-6 px-6 pt-20">
          <div className="grid gap-8 rounded-3xl bg-[var(--accent)] p-6 text-[var(--accent-ink)] sm:p-10 md:grid-cols-[0.9fr_1.1fr]">
            <div>
              <h2 className="font-display text-5xl leading-none font-bold uppercase">{trial ? d.trialBanner : form.title}</h2>
              <p className="mt-4 max-w-sm opacity-80">{form.intro}</p>
            </div>
            <WhatsAppForm
              phone={v.phone}
              greeting={k.cta.message.replace("{name}", v.name.primary)}
              fields={form.fields}
              submit={form.submit}
              callLabel={k.cta.call}
              chooseOne={d.chooseOne}
              lead="booking"
              classes={{
                label: "text-sm font-semibold",
                input: "w-full rounded-xl border-0 bg-[var(--bg)] px-4 py-3 text-base text-[var(--ink)] outline-none placeholder:text-[var(--muted)] focus-visible:ring-2 focus-visible:ring-[var(--bg)]/40",
                button: "mt-1 w-full rounded-full bg-[var(--bg)] px-6 py-3.5 font-semibold text-[var(--ink)] hover:brightness-150",
              }}
            />
          </div>
        </section>
      ) : null}

      {/* Photos */}
      {v.gallery.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-20" aria-label={d.photos}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {v.gallery.slice(0, 6).map((src) => (
              <Photo key={src} src={src} grade="fitness" sizes="(min-width: 640px) 33vw, 50vw" className="aspect-[4/5] rounded-2xl" />
            ))}
          </div>
        </section>
      ) : null}

      <Reviews
        v={v}
        heading={d.reviewThemes}
        c={{
          wrap: "mx-auto max-w-6xl px-6 pt-20",
          card: `${card} p-6 sm:p-8`,
          title: h2,
          number: "font-display text-7xl font-bold",
          star: "text-[var(--accent)]",
          muted: "text-[var(--muted)]",
          bar: "bg-[var(--accent)]",
          track: "bg-white/10",
          chip: "rounded-full bg-[var(--soft)] px-4 py-1.5 text-sm",
        }}
      />

      {/* Hours and location */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
          <div className={`${card} p-6 sm:p-8`}>
            <h2 className="font-display text-3xl font-bold uppercase">{d.hoursAndLocation}</h2>
            <div className="mt-6">
              <HoursRows v={v} row="border-b border-[var(--line)] pb-2.5" muted="text-[var(--muted)]" empty={d.callAheadClasses} />
            </div>
            <div className="mt-6">
              <Contact v={v} phone="text-lg font-semibold text-[var(--accent)]" link="font-semibold underline underline-offset-4" />
            </div>
          </div>
          {v.coords ? <MapEmbed lat={v.coords.lat} lng={v.coords.lng} title={d.mapOf(b.business)} look="dark" className="min-h-[18rem] rounded-2xl" /> : null}
        </div>
      </section>

      <footer className="border-t border-[var(--line)] text-[var(--muted)]">
        <SourceNote lang={lang} mapsUrl={v.mapsUrl} updated={v.reviewsUpdated} hasMentions={v.mentions.length > 0} />
      </footer>

      <StickyCta cta={heroCta} barClass="border-t border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" buttonClass="bg-[var(--accent)] text-[var(--accent-ink)]" />
    </div>
  );
}
