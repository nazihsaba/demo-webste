import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Not found · غير موجود", robots: { index: false } };

/** For addresses that match no page at all, in both languages. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className={fontVariables}>
        <main className="t-dir font-body flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--bg)] px-6 text-center text-[var(--ink)]">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Nothing here</h1>
            <Link href="/admin" className="mt-3 inline-block font-medium text-[var(--accent)] underline underline-offset-4">Go to the admin page</Link>
          </div>
          <div dir="rtl" lang="ar">
            <h2 className="font-display text-3xl font-bold">لا شيء هنا</h2>
            <Link href="/admin" className="mt-3 inline-block font-medium text-[var(--accent)] underline underline-offset-4">اذهب إلى صفحة الإدارة</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
