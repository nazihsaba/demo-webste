import { getSupabase, isSampleMode } from "@/lib/supabase";

/**
 * Lead tracking (checklist P1). The business pages send one small message
 * here when someone taps WhatsApp or Call, or sends a quote / booking
 * form. Stored in the Supabase `leads` table (setup/04-directory-migration.sql).
 * Never blocks the visitor: any failure is silent.
 */
const ACTIONS = new Set(["whatsapp", "call", "quote", "booking", "directions", "website", "menu"]);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug.slice(0, 120) : "";
  const action = typeof body.action === "string" ? body.action : "";
  const lang = body.lang === "ar" ? "ar" : "en";
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : null;

  if (!/^[\p{L}\p{N}-]+$/u.test(slug) || !ACTIONS.has(action)) return new Response(null, { status: 400 });
  if (isSampleMode) return new Response(null, { status: 204 });

  const db = getSupabase();
  if (db) {
    const { error } = await db.from("leads").insert({ slug, action, lang, path });
    if (error) console.warn("Lead not saved:", error.message);
  }
  return new Response(null, { status: 204 });
}
