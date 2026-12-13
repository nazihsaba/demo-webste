# Local business directory (English and Arabic)

A directory of Lebanese businesses, built from the sheet
"shop category / website templates (vRB)": ten categories, five page
families, search and filters, and one page per business in the design
for its category. Data comes from Supabase, filled by the n8n workflow.

## 1. Run it locally

    npm install
    cp .env.example .env.local     # then fill in your Supabase keys
    npm run dev

No database to hand? Use the built-in samples (13 businesses, every category):

    USE_SAMPLE_DATA=1 npm run dev

## 2. Supabase: run the SQL files once

In Supabase -> SQL Editor, run in order (each is safe to run twice):

1. `setup/01-supabase-migration.sql`: hours, highlights, review keywords.
2. `setup/04-directory-migration.sql`: directory fields (price level,
   verified, category facts, class schedule, links) and the `leads`
   table for lead tracking.

The site works before step 2, just without the new filters and facts.
Every filter and section hides itself until some business has the data.

## 3. Deploy

Push to GitHub; Vercel builds it. Settings -> Environment Variables
needs the Supabase URL and key (see `.env.example`), ticked for both
Production and Preview.

## The pages

| Address | What it is |
|---|---|
| `/` | Home: search with location, the ten categories, top rated, cities |
| `/lb/beauty-salons` | One category across Lebanon, with its own filters |
| `/lb/beirut` | Everything in one city |
| `/lb/beirut/beauty-salons` | One category in one city |
| `/search?q=haircut` | Search across everything |
| `/<business-slug>` | One business, in its category's design |
| `/ar/...` | The same page in Arabic, right to left |

Old business links (`/<slug>`) keep working.

## Where the sheet lives in the code

| Sheet | Code |
|---|---|
| Category Templates (10 rows) | `CATEGORIES` in `lib/directory.ts`: name, filters, page facts, quick picks, reference site |
| Reusable Directory Themes (5 families) | `FAMILIES` in `lib/directory.ts`; cards in `components/directory/listing-card.tsx`; category page sections in `components/pages/directory-pages.tsx` |
| Business page designs | `components/templates/` (appointments, quote, restaurant + coffee-shop, events, education, and general for anything else) |
| Category facts (brands, credentials, class schedule...) | Supabase `attributes` and `schedule` columns, listed in `ATTRS` in `lib/directory.ts`, shown by `components/site/facts.tsx` |
| Button words and WhatsApp forms | `lib/categories.ts` |
| Every word on the site, English and Arabic | `lib/i18n.ts` |

### Developer checklist status

| Priority | Item | Status |
|---|---|---|
| P0 | Dynamic category/location pages | Done: one engine, filters set per category |
| P0 | Source attribution | Done: "Information from Google Maps", review date, link, on every business page |
| P0 | Business identity matching | Done on display: same phone, or same name in the same area, shows once. SQL to find duplicates is in `04-directory-migration.sql` |
| P0 | Bilingual support | Done: `/ar` mirrors every page, right to left |
| P0 | SEO-friendly URLs | Done: `/lb/<city>/<category>`, sitemap, hreflang. Indexing stays off until `ALLOW_INDEXING=1` |
| P1 | Lead tracking | Done: WhatsApp, call, form, directions and link taps go to the `leads` table |
| P1 | Business claim workflow | Not yet (needs owner logins) |
| P1 | Subscriptions | Not yet (needs payments) |
| P1 | Review summaries | Only Google's own review keywords are shown; nothing is written or invented |
| P2 | Merchant analytics | Not yet; the `leads` table is the data it will use |

### How a business gets its category and design

The Google category decides (`lib/categories.ts`): "Hair salon" -> beauty
salons -> the appointments design. A design saved in the Supabase
`template` column is used only when the category matches nothing.
To teach it a new word, add it to the right `match` line.

### Adding facts for a business

Fill the `attributes` column in Supabase with JSON, for example
`{"brands": ["Toyota", "Kia"], "emergency": true}`. The keys for each
category are listed in `setup/04-directory-migration.sql`. Filters for
that fact appear on the category page as soon as one business has it.

## Things worth knowing

- **Landlines get a call button, not WhatsApp.** Mobile prefixes (3, 70,
  71, 76, 78, 79, 81) get WhatsApp; a wa.me link to a landline fails.
- **Request forms never touch a server.** They open WhatsApp with the
  answers typed in; the visitor presses send. Only the tap is counted.
- **Leads are private.** Visitors can add a row; nobody can read them
  with the public key. Read them in Supabase -> Table Editor -> leads.
- **New businesses need no redeploy.** Pages are made on first visit,
  then refreshed at most every 10 minutes.
- **Photos** are resized by Vercel (free plan has a monthly limit).
- `public/samples/` is only for `USE_SAMPLE_DATA`.
