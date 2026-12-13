import Link from "next/link";
import { href, t, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export type Crumb = { label: string; path: string };

/**
 * The bar on top of every page: directory name (back to home), where you
 * are, and the language switch. `className` sets its colours so it sits
 * inside each business template.
 */
export function SiteHeader({
  lang,
  path,
  crumbs = [],
  className = "border-b border-[var(--line)] text-[var(--muted)]",
}: {
  lang: Lang;
  /** This page's path in English, without /ar: used for the language switch. */
  path: string;
  crumbs?: Crumb[];
  className?: string;
}) {
  const d = t(lang);
  const otherHref = lang === "en" ? href("ar", path) : path;
  return (
    <div className={`relative z-30 ${className}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        {d.skip}
      </a>
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 text-sm sm:px-6" aria-label="Breadcrumb">
        <Link href={href(lang, "/")} className="shrink-0 font-semibold tracking-tight text-current opacity-100 hover:opacity-80">
          {SITE.name[lang]}
        </Link>
        <ol className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          {crumbs.map((c) => (
            <li key={c.path} className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="opacity-40">/</span>
              <Link href={href(lang, c.path)} className="truncate hover:underline hover:underline-offset-4">
                {c.label}
              </Link>
            </li>
          ))}
        </ol>
        <a href={otherHref} hrefLang={lang === "en" ? "ar" : "en"} lang={lang === "en" ? "ar" : "en"} aria-label={d.languageLabel} className="shrink-0 rounded-full border border-current/20 px-3 py-1 hover:border-current/50">
          {d.language}
        </a>
      </nav>
    </div>
  );
}
