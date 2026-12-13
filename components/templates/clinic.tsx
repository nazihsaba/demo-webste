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
 * Clinic: "the calm waiting room".
 * Sheet row 4, dentists and clinics: credentials, services, verified
 * contact, booking. Trust comes first, so the doctor's qualifications sit
 * on the photo, specialties and languages sit right under the name, and
 * the booking form is one tap away.
 */
export function ClinicTemplate({ b, lang = "en" }: { b: Business; lang?: Lang }) {
  const v = buildView(b, lang);
  const d = v.t;
  const k = v.kind.form ? v.kind : localizeKind(kindById("clinic"), lang);
  const form = k.form!;
  const quals = factOf(v, "qualifications");
  const specialties = factOf(v, "specialties");
  const languages = factOf(v, "languages");
  const canBook = Boolean(v.phone?.isMobile);
  const bookHref = (service: string) => `https://wa.me/${v.phone!.full}?text=${encodeURIComponent(v.greeting + service)}`;
  const heroCta = v.cta && canBook ? { ...v.cta, kind: "call" as const, href: "#book", label: d.bookAVisit } : v.cta;

  const primary =
    "rounded-xl bg-[var(--accent)] px-6 py-3.5 text-center font-semibold text-[var(--accent-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";
  const ghost = "rounded-xl border border-[var(--line)] bg-[var(--bg-2)] px-6 py-3.5 text-center font-semibold transition-colors hover:border-[var(--accent)]";
  const card = "rounded-2xl border border-[var(--line)] bg-[var(--bg-2)]";
  const chip = "rounded-lg bg-[var(--soft)] px-3 py-1.5 text-sm font-medium text-[var(--accent)]";
  const h2 = "font-display text-3xl font-semibold tracking-tight";

  return (
    <div className="t-clinic font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
      <SiteHeader lang={lang} path={`/${b.slug}`} className="border-b border-[var(--line)] bg-[var(--bg-2)] text-[var(--muted)]" />
      <LeadTracker slug={b.slug} lang={lang} />

      {/* Hero */}
      <header id="main" className="border-b border-[var(--line)] bg-[var(--bg-2)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 pt-10 pb-14 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pt-14 md:pb-20">
          <div className="reveal">
            {v.verified ? (
              <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[var(--soft)] px-3 py-1 text-sm font-medium text-[var(--accent)]">
                <span aria-hidden="true">✓</span> {d.verifiedContact}
              </p>
            ) : null}
            {v.kicker ? <p className="text-sm font-medium text-[var(--muted)]">{v.kicker}</p> : null}
            <h1 className="font-display mt-2 text-[clamp(2.5rem,6.5vw,4.5rem)] leading-[1] font-semibold tracking-[-0.025em] text-balance">
              {v.name.primary}
              {v.name.secondary ? (
                <span dir="auto" className="mt-3 block text-[0.45em] leading-tight font-medium text-[var(--muted)]">
                  {v.name.secondary}
                </span>
              ) : null}
            </h1>
            {v.headline ? <p className="mt-4 max-w-lg text-lg text-[var(--muted)] text-balance">{v.headline}</p> : null}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
              {v.rating !== undefined ? (
                <span className="inline-flex items-center gap-2">
                  <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className="text-[#e0a526]" />
                  <span className="font-semibold text-[var(--ink)]">{v.rating.toFixed(1)}</span>
                  {v.reviews ? <span>{d.fromReviews(v.reviews)}</span> : null}
                </span>
              ) : null}
              <OpenStatus week={v.week} lang={lang} />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {heroCta ? (
                <a href={heroCta.href} data-lead={heroCta.href.startsWith("#") ? undefined : heroCta.kind} target={heroCta.kind === "whatsapp" ? "_blank" : undefined} rel="noopener noreferrer" className={primary}>
                  {heroCta.label}
                </a>
              ) : null}
              {v.phone && canBook ? (
                <a href={`tel:+${v.phone.full}`} data-lead="call" className={ghost}>
                  {d.call}
                </a>
              ) : null}
            </div>
          </div>

          <div className="reveal-late relative">
            {v.hero ? (
              <Photo src={v.hero} grade="clinic" priority sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/3] rounded-3xl" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-[var(--soft)]" aria-hidden="true">
                <span className="font-display text-[8rem] leading-none font-semibold text-[var(--accent)]/25">{initial(v)}</span>
              </div>
            )}
            {quals ? (
              <div className={`${card} relative z-10 -mt-10 ms-4 me-4 p-5 shadow-[0_20px_40px_-24px_rgb(16_38_42/0.4)] sm:ms-8 sm:me-8`}>
                <p className="text-sm font-semibold text-[var(--accent)]">{d.credentials}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {quals.values.slice(0, 4).map((q) => (
                    <li key={q} dir="auto" className="flex gap-2">
                      <span aria-hidden="true" className="text-[var(--accent)]">•</span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Specialties, languages, today's hours */}
      {specialties || languages || v.week ? (
        <section className="mx-auto max-w-6xl px-6 pt-12">
          <div className={`${card} grid gap-6 p-6 sm:p-8 md:grid-cols-3`}>
            {specialties ? (
              <div>
                <p className="text-sm text-[var(--muted)]">{specialties.label}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {specialties.values.map((s) => (
                    <span key={s} dir="auto" className={chip}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {languages ? (
              <div>
                <p className="text-sm text-[var(--muted)]">{languages.label}</p>
                <p className="mt-2 font-medium">{languages.values.join(" · ")}</p>
              </div>
            ) : null}
            {v.week ? (
              <div>
                <p className="text-sm text-[var(--muted)]">{d.openingHours}</p>
                <OpenStatus week={v.week} lang={lang} className="mt-2 block font-medium" />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Treatments */}
      {v.offerings.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-labelledby="services">
          <h2 id="services" className={h2}>
            {v.kind.services}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {v.offerings.map((item) => (
              <li key={item.name} className={`${card} flex flex-col p-5`}>
                <p className="font-semibold">{item.name}</p>
                {item.description ? <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p> : null}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="font-semibold tabular-nums">{item.price ?? ""}</span>
                  {canBook ? (
                    <a href={bookHref(item.name)} target="_blank" rel="noopener noreferrer" data-lead="booking" aria-label={d.bookService(item.name)} className="text-sm font-semibold text-[var(--accent)] hover:underline">
                      {d.book} →
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* About */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pt-16 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className={h2}>{d.aboutClinic}</h2>
          <p className="mt-5 text-lg leading-relaxed">{v.about}</p>
        </div>
        {v.highlights.length ? (
          <ul className={`${card} space-y-3 self-start p-6`}>
            {v.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-xs font-bold text-[var(--accent)]">
                  ✓
                </span>
                {h}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Booking */}
      <section id="book" className="mx-auto max-w-6xl scroll-mt-6 px-6 pt-16">
        <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          {v.phone ? (
            <div className="rounded-2xl bg-[var(--accent)] p-6 text-[var(--accent-ink)] sm:p-8">
              <h2 className="font-display text-3xl font-semibold">{form.title}</h2>
              <p className="mt-1.5 text-sm opacity-80">{form.intro}</p>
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
                    label: "text-sm font-medium",
                    input: "w-full rounded-xl border-0 bg-white px-4 py-3 text-base text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                    button: "mt-1 w-full rounded-xl bg-[var(--ink)] px-6 py-3.5 font-semibold text-white hover:brightness-125",
                  }}
                />
              </div>
            </div>
          ) : null}
          <div className={`${card} p-6 sm:p-8`}>
            <h2 className="font-display text-2xl font-semibold">{d.openingHours}</h2>
            <div className="mt-5">
              <HoursRows v={v} row="border-b border-[var(--line)] pb-2.5" muted="text-[var(--muted)]" />
            </div>
          </div>
        </div>
      </section>

      {/* Photos */}
      {v.gallery.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-label={d.photos}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {v.gallery.slice(0, 4).map((src) => (
              <Photo key={src} src={src} grade="clinic" sizes="(min-width: 640px) 25vw, 50vw" className="aspect-square rounded-2xl" />
            ))}
          </div>
        </section>
      ) : null}

      <Reviews
        v={v}
        heading={d.reviewThemes}
        c={{
          wrap: "mx-auto max-w-6xl px-6 pt-16",
          card: `${card} p-6 sm:p-8`,
          title: h2,
          number: "font-display text-6xl font-semibold",
          star: "text-[#e0a526]",
          muted: "text-[var(--muted)]",
          bar: "bg-[var(--accent)]",
          track: "bg-[var(--ink)]/[0.07]",
          chip,
        }}
      />

      {/* Location */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
          <div className={`${card} p-6 sm:p-8`}>
            <h2 className="font-display text-2xl font-semibold">{d.findUs}</h2>
            <div className="mt-5">
              <Contact v={v} phone="font-semibold text-[var(--accent)]" link="font-semibold underline underline-offset-4" />
            </div>
          </div>
          {v.coords ? <MapEmbed lat={v.coords.lat} lng={v.coords.lng} title={d.mapOf(b.business)} look="plain" className="min-h-[18rem] rounded-2xl" /> : null}
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-[var(--bg-2)] text-[var(--muted)]">
        <SourceNote lang={lang} mapsUrl={v.mapsUrl} updated={v.reviewsUpdated} hasMentions={v.mentions.length > 0} />
      </footer>

      <StickyCta cta={heroCta} barClass="border-t border-[var(--line)] bg-[var(--bg-2)]/95 backdrop-blur" buttonClass="bg-[var(--accent)] text-[var(--accent-ink)]" />
    </div>
  );
}
