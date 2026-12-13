import { href, t, type Lang } from "@/lib/i18n";

/**
 * A thin bar on top of every business page: a skip link and the
 * English / Arabic switch. Nothing else, so the page reads as the
 * business's own website. `className` sets the colours per template.
 */
export function SiteHeader({
  lang,
  path,
  className = "border-b border-[var(--line)] text-[var(--muted)]",
}: {
  lang: Lang;
  /** This page's path in English, without /ar: used for the language switch. */
  path: string;
  className?: string;
}) {
  const d = t(lang);
  const otherHref = lang === "en" ? href("ar", path) : path;
  return (
    <div className={`relative z-30 ${className}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        {d.skip}
      </a>
      <nav className="mx-auto flex max-w-6xl items-center justify-end px-4 py-2 text-sm sm:px-6" aria-label={d.languageLabel}>
        <a href={otherHref} hrefLang={lang === "en" ? "ar" : "en"} lang={lang === "en" ? "ar" : "en"} className="rounded-full border border-current/20 px-3 py-1 hover:border-current/50">
          {d.language}
        </a>
      </nav>
    </div>
  );
}
