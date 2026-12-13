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
 * Electronics repair: "the repair bench".
 * Sheet row 10, phones, laptops, appliances: repair menu, turnaround,
 * quote. Lab grey and signal blue, technical type. The repair menu is a
 * clean price table, the turnaround is a badge next to the name, and the
 * quote form sits beside it.
 */
export function RepairTemplate({ b, lang = "en" }: { b: Business; lang?: Lang }) {
  const v = buildView(b, lang);
  const d = v.t;
  const k = v.kind.form ? v.kind : localizeKind(kindById("repair"), lang);
  const form = k.form!;
  const devices = factOf(v, "devices");
  const brands = factOf(v, "brands");
  const types = factOf(v, "repair_types");
  const turnaround = factOf(v, "turnaround");
  const canWhatsApp = Boolean(v.phone?.isMobile);
  const askHref = (service: string) => `https://wa.me/${v.phone!.full}?text=${encodeURIComponent(`${k.cta.message.replace("{name}", v.name.primary)} ${service}`)}`;
  const heroCta = v.cta && canWhatsApp ? { ...v.cta, kind: "call" as const, href: "#quote" } : v.cta;

  const button =
    "rounded-lg bg-[var(--accent)] px-6 py-3.5 text-center font-semibold text-[var(--accent-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";
  const card = "rounded-xl border border-[var(--line)] bg-[var(--bg-2)]";
  const h2 = "font-display text-3xl font-bold tracking-tight";
  const mono = "font-mono text-xs tracking-wider text-[var(--muted)] uppercase";

  return (
    <div className="t-repair font-body min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
      <SiteHeader lang={lang} path={`/${b.slug}`} className="border-b border-[var(--line)] bg-[var(--bg-2)] text-[var(--muted)]" />
      <LeadTracker slug={b.slug} lang={lang} />

      {/* Hero */}
      <header id="main" className="mx-auto grid max-w-6xl gap-10 px-6 pt-10 pb-16 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pt-16">
        <div className="reveal">
          {v.kicker ? <p className={mono}>{v.kicker}</p> : null}
          <h1 className="font-display mt-3 text-[clamp(2.6rem,7vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.035em] text-balance">
            {v.name.primary}
            {v.name.secondary ? (
              <span dir="auto" className="mt-3 block text-[0.45em] leading-tight font-medium text-[var(--muted)]">
                {v.name.secondary}
              </span>
            ) : null}
          </h1>
          {v.headline ? <p className="mt-4 max-w-lg text-lg text-[var(--muted)] text-balance">{v.headline}</p> : null}

          <div className="mt-6 flex flex-wrap gap-2">
            {turnaround ? (
              <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-ink)]">
                {turnaround.label}: {turnaround.values[0]}
              </span>
            ) : null}
            {v.verified ? (
              <span className="rounded-lg border border-[var(--line)] bg-[var(--bg-2)] px-3 py-1.5 text-sm font-semibold">
                <span aria-hidden="true" className="text-[var(--accent)]">✓</span> {d.verifiedContact}
              </span>
            ) : null}
          </div>

          {devices ? (
            <div className="mt-7">
              <p className={mono}>{d.devicesWeFix}</p>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {devices.values.map((dev) => (
                  <li key={dev} dir="auto" className={`${card} px-4 py-3 font-semibold`}>
                    {dev}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
            {v.rating !== undefined ? (
              <span className="inline-flex items-center gap-2">
                <Stars rating={v.rating} label={d.outOf5(v.rating.toFixed(1))} className="text-[#f5a524]" />
                <span className="font-semibold text-[var(--ink)]">{v.rating.toFixed(1)}</span>
                {v.reviews ? <span>{d.fromReviews(v.reviews)}</span> : null}
              </span>
            ) : null}
            <OpenStatus week={v.week} lang={lang} />
          </div>

          {v.hero ? <Photo src={v.hero} grade="repair" priority sizes="(min-width: 768px) 55vw, 100vw" className="mt-8 aspect-[16/9] rounded-xl" /> : null}
        </div>

        {v.phone ? (
          <div id="quote" className={`${card} reveal-late scroll-mt-6 self-start p-6 shadow-[0_24px_48px_-28px_rgb(13_17_23/0.35)] sm:p-8`}>
            <p className={mono}>{d.getAQuote}</p>
            <h2 className="font-display mt-1 text-3xl font-bold">{form.title}</h2>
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
                  label: "text-sm font-medium",
                  input:
                    "w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-base outline-none placeholder:text-[var(--muted)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25",
                  button: `mt-1 w-full ${button}`,
                }}
              />
            </div>
          </div>
        ) : null}
      </header>

      {/* Repair menu */}
      {v.offerings.length ? (
        <section className="mx-auto max-w-6xl px-6" aria-labelledby="menu">
          <h2 id="menu" className={h2}>
            {d.repairMenu}
          </h2>
          <div className={`${card} mt-6 overflow-hidden`}>
            <div className={`grid grid-cols-[1fr_auto] gap-4 border-b border-[var(--line)] bg-[var(--soft)] px-5 py-3 ${mono}`}>
              <span>{d.repair}</span>
              <span>{d.price}</span>
            </div>
            <ul className="divide-y divide-[var(--line)]">
              {v.offerings.map((item) => (
                <li key={item.name} className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-4">
                  <span className="min-w-0">
                    <span className="font-semibold">{item.name}</span>
                    {item.description ? <span className="mt-0.5 block text-sm text-[var(--muted)]">{item.description}</span> : null}
                  </span>
                  <span className="text-end">
                    {item.price ? (
                      <span className="block font-semibold tabular-nums">{item.price}</span>
                    ) : canWhatsApp ? (
                      <a href={askHref(item.name)} target="_blank" rel="noopener noreferrer" data-lead="quote" className="text-sm font-semibold text-[var(--accent)] hover:underline">
                        {d.getAQuote}
                      </a>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Brands and repair types */}
      {brands || types ? (
        <section className="mx-auto grid max-w-6xl gap-4 px-6 pt-16 md:grid-cols-2">
          {brands ? (
            <div className={`${card} p-6`}>
              <p className={mono}>{d.brandsWeFix}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {brands.values.map((x) => (
                  <li key={x} dir="auto" className="rounded-lg border border-[var(--ink)]/15 px-4 py-2 text-lg font-bold tracking-tight">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {types ? (
            <div className={`${card} p-6`}>
              <p className={mono}>{types.label}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {types.values.map((x) => (
                  <li key={x} dir="auto" className="rounded-lg bg-[var(--soft)] px-3 py-1.5 font-medium">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* About */}
      <section className="mx-auto max-w-3xl px-6 pt-16">
        <h2 className={h2}>{d.aboutShop}</h2>
        <p className="mt-5 text-lg leading-relaxed">{v.about}</p>
        {v.highlights.length ? (
          <ul className="mt-6 flex flex-wrap gap-2">
            {v.highlights.map((h) => (
              <li key={h} className="rounded-lg border border-[var(--line)] bg-[var(--bg-2)] px-3 py-1.5 text-sm font-medium">
                {h}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Photos */}
      {v.gallery.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16" aria-label={d.photos}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {v.gallery.slice(0, 4).map((src) => (
              <Photo key={src} src={src} grade="repair" sizes="(min-width: 640px) 25vw, 50vw" className="aspect-square rounded-xl" />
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
          star: "text-[#f5a524]",
          muted: "text-[var(--muted)]",
          bar: "bg-[var(--accent)]",
          track: "bg-[var(--ink)]/[0.07]",
          chip: "rounded-lg bg-[var(--soft)] px-3 py-1.5 text-sm",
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
              <Contact v={v} phone="text-lg font-semibold text-[var(--accent)]" link="font-semibold underline underline-offset-4" />
            </div>
          </div>
          {v.coords ? <MapEmbed lat={v.coords.lat} lng={v.coords.lng} title={d.mapOf(b.business)} look="plain" className="min-h-[18rem] rounded-xl" /> : null}
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-[var(--bg-2)] text-[var(--muted)]">
        <SourceNote lang={lang} mapsUrl={v.mapsUrl} updated={v.reviewsUpdated} hasMentions={v.mentions.length > 0} />
      </footer>

      <StickyCta cta={heroCta} barClass="border-t border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" buttonClass="bg-[var(--accent)] text-[var(--accent-ink)]" />
    </div>
  );
}
