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
 * Home maintenance: "the van door".
 * Sheet row 3, plumbers, electricians, AC, handymen: service coverage,
 * quote form, verification, reviews. Navy and hi-vis yellow. An emergency
 * bar sits on top when they do call-outs, the areas they cover get their
 * own section, and the quote form is in the hero.
 */
export function HomeTemplate({ b, lang = "en" }: { b: Business; lang?: Lang }) {
  const v = buildView(b, lang);
  const d = v.t;
  const k = v.kind.form ? v.kind : localizeKind(kindById("home"), lang);
  const form = k.form!;
  const trades = factOf(v, "trades");
  const areas = factOf(v, "service_areas");
  const emergency = factOf(v, "emergency");
  const canWhatsApp = Boolean(v.phone?.isMobile);
  const askHref = (service: string) => `https://wa.me/${v.phone!.full}?text=${encodeURIComponent(`${k.cta.message.replace("{name}", v.name.primary)} ${service}`)}`;
  const heroCta = v.cta && canWhatsApp ? { ...v.cta, kind: "call" as const, href: "#quote" } : v.cta;

  const button =
    "rounded-lg bg-[var(--accent)] px-6 py-3.5 text-center font-bold text-[var(--accent-ink)] transition-[filter] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";
  const card = "rounded-xl border border-[var(--line)] bg-[var(--bg-2)]";
  const h2 = "font-display text-3xl font-bold tracking-tight sm:text-4xl";

  return (
    <div className="t-home font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
      {emergency && v.phone ? (
        <a href={`tel:+${v.phone.full}`} data-lead="call" className="block bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-bold text-[var(--accent-ink)]">
          {d.emergencyBanner} · {d.callNow} <span dir="ltr">{v.phone.display}</span>
        </a>
      ) : null}
      <SiteHeader lang={lang} path={`/${b.slug}`} className="bg-[var(--navy)] text-white/60" />
      <LeadTracker slug={b.slug} lang={lang} />

      {/* Hero with the quote form */}
      <header id="main" className="bg-[var(--navy)] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-8 pb-14 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pt-14 md:pb-20">
          <div className="reveal">
            <div className="flex flex-wrap gap-2">
              {v.verified ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-sm font-semibold">
                  <span aria-hidden="true" className="text-[var(--accent)]">✓</span> {d.verifiedContact}
                </span>
              ) : null}
              {v.area ? <span className="rounded-md bg-white/10 px-2.5 py-1 text-sm">{d.basedIn(v.area)}</span> : null}
            </div>
            <h1 className="font-display mt-5 text-[clamp(2.8rem,7.5vw,5.25rem)] leading-[0.95] font-bold tracking-[-0.02em] text-balance">
              {v.name.primary}
              {v.name.secondary ? (
                <span dir="auto" className="mt-3 block text-[0.42em] leading-tight font-medium text-white/60">
                  {v.name.secondary}
                </span>
              ) : null}
            </h1>
            {v.headline ? <p className="mt-4 max-w-lg text-lg text-white/70 text-balance">{v.headline}</p> : null}

            {trades ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {trades.values.map((t) => (
                  <li key={t} dir="auto" className="rounded-md border border-white/20 px-3 py-1.5 font-semibold">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/70">
              {v.rating !== undefined ? (
                <span className="inline-flex items-center gap-2">
                  <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className="text-[var(--accent)]" />
                  <span className="font-bold text-white">{v.rating.toFixed(1)}</span>
                  {v.reviews ? <span>{d.fromReviews(v.reviews)}</span> : null}
                </span>
              ) : null}
              <OpenStatus week={v.week} lang={lang} />
            </div>

            {v.hero ? <Photo src={v.hero} grade="home" priority sizes="(min-width: 768px) 55vw, 100vw" className="mt-8 aspect-[16/9] rounded-xl" /> : null}
          </div>

          {v.phone ? (
            <div id="quote" className="reveal-late scroll-mt-6 self-start rounded-2xl bg-[var(--bg-2)] p-6 text-[var(--ink)] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:p-8">
              <h2 className="font-display text-3xl font-bold">{form.title}</h2>
              <p className="mt-1.5 text-sm text-[var(--muted)]">{v.phone.isMobile ? form.intro : d.landlineQuote}</p>
              <div className="mt-6">
                <WhatsAppForm
                  phone={v.phone}
                  greeting={k.cta.message.replace("{name}", v.name.primary)}
                  fields={form.fields}
                  submit={form.submit}
                  callLabel={k.cta.call}
                  chooseOne={d.chooseOne}
                  classes={{
                    label: "text-sm font-semibold",
                    input:
                      "w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-base outline-none placeholder:text-[var(--muted)] focus-visible:border-[var(--navy)] focus-visible:ring-2 focus-visible:ring-[var(--navy)]/20",
                    button: `mt-1 w-full ${button}`,
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {/* Areas we cover */}
      {areas ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-labelledby="areas">
          <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-center">
            <h2 id="areas" className={h2}>
              {d.areasWeCover}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {areas.values.map((a) => (
                <li key={a} dir="auto" className="rounded-lg bg-[var(--navy)] px-4 py-2.5 font-semibold text-white">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Services */}
      {v.offerings.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-labelledby="services">
          <h2 id="services" className={h2}>
            {v.kind.services}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {v.offerings.map((item) => (
              <li key={item.name} className={`${card} flex flex-col p-5`}>
                <p className="flex gap-3 font-bold">
                  <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-sm bg-[var(--accent)]" />
                  {item.name}
                </p>
                {item.description ? <p className="mt-1 ps-5.5 text-sm text-[var(--muted)]">{item.description}</p> : null}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4 ps-5.5">
                  <span className="font-bold tabular-nums">{item.price ?? ""}</span>
                  {canWhatsApp ? (
                    <a href={askHref(item.name)} target="_blank" rel="noopener noreferrer" data-lead="quote" className="text-sm font-bold text-[var(--navy)] underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                      {d.getAQuote}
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
          <h2 className={h2}>{d.aboutShop}</h2>
          <p className="mt-5 text-lg leading-relaxed">{v.about}</p>
        </div>
        {v.highlights.length ? (
          <div className={`${card} self-start p-6`}>
            <p className="font-bold">{d.whyChoose}</p>
            <ul className="mt-4 space-y-2.5">
              {v.highlights.map((h) => (
                <li key={h} className="flex gap-3">
                  <span aria-hidden="true" className="font-bold text-[var(--navy)]">✓</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Photos */}
      {v.gallery.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-label={d.photos}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {v.gallery.slice(0, 4).map((src) => (
              <Photo key={src} src={src} grade="home" sizes="(min-width: 640px) 25vw, 50vw" className="aspect-square rounded-xl" />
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
          number: "font-display text-6xl font-bold",
          star: "text-[#e5a800]",
          muted: "text-[var(--muted)]",
          bar: "bg-[var(--navy)]",
          track: "bg-[var(--ink)]/[0.07]",
          chip: "rounded-lg bg-[var(--bg)] px-3 py-1.5 text-sm",
        }}
      />

      {/* Hours and location */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
          <div className={`${card} p-6 sm:p-8`}>
            <h2 className="font-display text-2xl font-bold">{d.hoursAndLocation}</h2>
            <div className="mt-5">
              <HoursRows v={v} row="border-b border-[var(--line)] pb-2.5" muted="text-[var(--muted)]" />
            </div>
            <div className="mt-6">
              <Contact v={v} phone="text-lg font-bold text-[var(--navy)]" link="font-bold underline decoration-[var(--accent)] decoration-2 underline-offset-4" />
            </div>
          </div>
          {v.coords ? <MapEmbed lat={v.coords.lat} lng={v.coords.lng} title={d.mapOf(b.business)} look="plain" className="min-h-[18rem] rounded-xl" /> : null}
        </div>
      </section>

      <footer className="bg-[var(--navy)] text-white/55">
        <SourceNote lang={lang} mapsUrl={v.mapsUrl} updated={v.reviewsUpdated} hasMentions={v.mentions.length > 0} />
      </footer>

      <StickyCta cta={heroCta} barClass="border-t border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" buttonClass="bg-[var(--accent)] text-[var(--accent-ink)] font-bold" />
    </div>
  );
}
