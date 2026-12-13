"use client";

import { useEffect } from "react";
import type { Lang } from "@/lib/i18n";

/**
 * Lead tracking (checklist P1). Any link or form on the page marked with
 * data-lead="whatsapp" / "call" / "quote" / "booking" / ... is counted
 * once when used. sendBeacon survives the page switching to WhatsApp.
 */
export function LeadTracker({ slug, lang }: { slug: string; lang: Lang }) {
  useEffect(() => {
    const send = (action: string) => {
      // Clicks while checking a page from the admin are not real leads.
      if (location.pathname.startsWith("/admin")) return;
      const body = JSON.stringify({ slug, action, lang, path: location.pathname });
      try {
        if (!navigator.sendBeacon?.("/api/lead", new Blob([body], { type: "application/json" })))
          fetch("/api/lead", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
      } catch {
        /* never get in the visitor's way */
      }
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a[data-lead]");
      if (el) send(el.getAttribute("data-lead")!);
    };
    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      const action = form.getAttribute?.("data-lead");
      if (action) send(action);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [slug, lang]);

  return null;
}
