import Link from "next/link";
import { href, t } from "@/lib/i18n";

export default function NotFound() {
  const d = t("ar");
  return (
    <main className="t-dir font-body flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center text-[var(--ink)]">
      <h1 className="font-display text-3xl font-bold tracking-tight">{d.notFoundTitle}</h1>
      <p className="max-w-sm text-[var(--muted)]">{d.notFoundText}</p>
      <Link href={href("ar", "/")} className="font-medium text-[var(--accent)] underline underline-offset-4">
        {d.notFoundBack}
      </Link>
    </main>
  );
}
