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
import { Contact, HoursRows, initial, Reviews } from "./parts";

/**
 * Pet care: "the friendly front desk".
 * Sheet row 7, pet services: service, pet type, location, appointment.
 * Warm cream and leafy green, soft round shapes. Which pets they see is
 * the first thing under the name; each service can be booked on its own.
 */
export function PetTemplate({ b, lang = "en" }: { b: Business; lang?: Lang }) {
  const v = buildView(b, lang);
  const d = v.t;
  const k = v.kind.form ? v.kind : localizeKind(kindById("pet"), lang);
  const form = k.form!;
  const petTypes = factOf(v, "pet_types");
  const services = factOf(v, "pet_services");
  const byAppointment = factOf(v, "appointments");
  const canBook = Boolean(v.phone?.isMobile);
  const bookHref = (service: string) => `https://wa.me/${v.phone!.full}?text=${encodeURIComponent(v.greeting + service)}`;
  const heroCta = v.cta && canBook ? { ...v.cta, kind: "call" as const, href: "#book", label: d.bookAVisit } : v.cta;

  const primary =
    "rounded-full bg-[var(--accent)] px-7 py-3.5 text-center font-semibold text-[var(--accent-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";
  const card = "rounded-[2rem] bg-[var(--bg-2)]";
  const h2 = "font-display text-3xl font-bold tracking-tight sm:text-4xl";

  return (
    <div className="t-pet font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
      <SiteHeader lang={lang} path={`/${b.slug}`} className="text-[var(--muted)]" />
      <LeadTracker slug={b.slug} lang={lang} />

      {/* Hero */}
      <header id="main" className="mx-auto grid max-w-6xl items-center gap-10 px-6 pt-6 pb-16 md:grid-cols-[1.05fr_0.95fr] md:pt-12">
        <div className="reveal">
          {v.kicker ? <p className="font-medium text-[var(--accent)]">{v.kicker}</p> : null}
          <h1 className="font-display mt-2 text-[clamp(2.7rem,7vw,5rem)] leading-[0.95] font-bold tracking-[-0.03em] text-balance">
            {v.name.primary}
            {v.name.secondary ? (
              <span dir="auto" className="mt-3 block text-[0.45em] leading-tight font-medium text-[var(--muted)]">
                {v.name.secondary}
              </span>
            ) : null}
          </h1>
          {v.headline ? <p className="mt-4 max-w-md text-lg text-[var(--muted)] text-balance">{v.headline}</p> : null}

          {petTypes ? (
            <div className="mt-6">
              <p className="text-sm text-[var(--muted)]">{d.petsWeCareFor}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {petTypes.values.map((p) => (
                  <li key={p} dir="auto" className="rounded-full bg-[var(--soft)] px-4 py-1.5 font-medium">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
            {v.rating !== undefined ? (
              <span className="inline-flex items-center gap-2">
                <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className="text-[var(--sun)]" />
                <span className="font-semibold text-[var(--ink)]">{v.rating.toFixed(1)}</span>
                {v.reviews ? <span>{d.fromReviews(v.reviews)}</span> : null}
              </span>
            ) : null}
            <OpenStatus week={v.week} lang={lang} />
            {byAppointment ? <span className="rounded-full border border-[var(--line)] px-3 py-0.5">{d.byAppointment}</span> : null}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {heroCta ? (
              <a href={heroCta.href} data-lead={heroCta.href.startsWith("#") ? undefined : heroCta.kind} target={heroCta.kind === "whatsapp" ? "_blank" : undefined} rel="noopener noreferrer" className={primary}>
                {heroCta.label}
              </a>
            ) : null}
            {v.directions ? (
              <a href={v.directions} data-lead="directions" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent)] underline decoration-[var(--accent)]/30 underline-offset-4 hover:decoration-[var(--accent)]">
                {d.getDirections}
              </a>
            ) : null}
          </div>
        </div>

        <div className="reveal-late relative mx-auto w-full max-w-md">
          <div className="absolute -inset-3 -z-10 rotate-3 rounded-[3rem] bg-[var(--sun)]/40" aria-hidden="true" />
          {v.hero ? (
            <Photo src={v.hero} grade="pet" priority sizes="(min-width: 768px) 28rem, 90vw" className="aspect-square rounded-[3rem]" />
          ) : (
            <div className="grid aspect-square place-items-center rounded-[3rem] bg-[var(--soft)]" aria-hidden="true">
              <span className="font-display text-[9rem] leading-none font-bold text-[var(--accent)]/25">{initial(v)}</span>
            </div>
          )}
        </div>
      </header>

      {/* Service tiles */}
      {services ? (
        <section className="mx-auto max-w-6xl px-6 pb-4">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {services.values.map((s, i) => (
              <li key={s} dir="auto" className={`rounded-3xl p-5 text-lg font-semibold ${i % 3 === 0 ? "bg-[var(--accent)] text-[var(--accent-ink)]" : i % 3 === 1 ? "bg-[var(--sun)]/70" : "bg-[var(--soft)]"}`}>
                {s}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Services with prices */}
      {v.offerings.length ? (
        <section className="mx-auto max-w-4xl px-6 pt-16" aria-labelledby="services">
          <h2 id="services" className={h2}>
            {v.kind.services}
          </h2>
          <ul className={`${card} mt-6 divide-y divide-[var(--line)] px-6 sm:px-8`}>
            {v.offerings.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-4 py-5">
                <span className="min-w-0">
                  <span className="font-semibold">{item.name}</span>
                  {item.description ? <span className="mt-0.5 block text-sm text-[var(--muted)]">{item.description}</span> : null}
                </span>
                <span className="flex shrink-0 items-center gap-4">
                  {item.price ? <span className="font-semibold tabular-nums">{item.price}</span> : null}
                  {canBook ? (
                    <a href={bookHref(item.name)} target="_blank" rel="noopener noreferrer" data-lead="booking" aria-label={d.bookService(item.name)} className="rounded-full bg-[var(--soft)] px-4 py-1.5 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]">
                      {d.book}
                    </a>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* About */}
      <section className="mx-auto max-w-4xl px-6 pt-16">
        <div className={`${card} p-8 sm:p-10`}>
          <p className="text-xl leading-relaxed">{v.about}</p>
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
      </section>

      {/* Booking */}
      {v.phone ? (
        <section id="book" className="mx-auto max-w-4xl scroll-mt-6 px-6 pt-16">
          <div className="rounded-[2rem] bg-[var(--sun)]/60 p-6 sm:p-10">
            <h2 className={h2}>{form.title}</h2>
            <p className="mt-2 text-[var(--ink)]/75">{form.intro}</p>
            <div className="mt-6">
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
                  input: "w-full rounded-2xl border-0 bg-white px-4 py-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                  button: `mt-1 w-full ${primary}`,
                }}
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Photos */}
      {v.gallery.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-label={d.photos}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {v.gallery.slice(0, 6).map((src, i) => (
              <Photo key={src} src={src} grade="pet" sizes="(min-width: 640px) 33vw, 50vw" className={`aspect-square rounded-[2rem] ${i % 2 ? "sm:translate-y-6" : ""}`} />
            ))}
          </div>
        </section>
      ) : null}

      <Reviews
        v={v}
        heading={d.reviewThemes}
        c={{
          wrap: "mx-auto max-w-6xl px-6 pt-20",
          card: `${card} p-8`,
          title: h2,
          number: "font-display text-6xl font-bold",
          star: "text-[var(--sun)]",
          muted: "text-[var(--muted)]",
          bar: "bg-[var(--accent)]",
          track: "bg-[var(--ink)]/[0.07]",
          chip: "rounded-full bg-[var(--soft)] px-4 py-2 text-sm",
        }}
      />

      {/* Hours and location */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
          <div className={`${card} p-8`}>
            <h2 className="font-display text-2xl font-bold">{d.comeFindUs}</h2>
            <div className="mt-5">
              <HoursRows v={v} row="border-b border-[var(--line)] pb-2.5" muted="text-[var(--muted)]" />
            </div>
            <div className="mt-6">
              <Contact v={v} phone="text-lg font-semibold text-[var(--accent)]" link="font-semibold underline underline-offset-4" />
            </div>
          </div>
          {v.coords ? <MapEmbed lat={v.coords.lat} lng={v.coords.lng} title={d.mapOf(b.business)} look="warm" className="min-h-[18rem] rounded-[2rem]" /> : null}
        </div>
      </section>

      <footer className="border-t border-[var(--line)] text-[var(--muted)]">
        <SourceNote lang={lang} mapsUrl={v.mapsUrl} updated={v.reviewsUpdated} hasMentions={v.mentions.length > 0} />
      </footer>

      <StickyCta cta={heroCta} barClass="border-t border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" buttonClass="bg-[var(--accent)] text-[var(--accent-ink)]" />
    </div>
  );
}
