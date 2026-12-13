# Business page templates (English and Arabic)

You scrape businesses into Supabase. This site turns each one into its own
page, in the design for its type, and gives you one admin page that lists
them all.

- **`/admin`**: every business, which template it got, what info it has
  and what is missing, with links to its pages. Also a preview of all 12
  templates.
- **`/<slug>`**: one business, in its template. **`/ar/<slug>`**: the same
  page in Arabic, right to left.

`/` goes straight to `/admin`. There are no other public pages.

## 1. Run it locally

    npm install
    cp .env.example .env.local     # then fill in your Supabase keys
    npm run dev

No database to hand? Use the built-in samples (one business per template):

    USE_SAMPLE_DATA=1 npm run dev

## 2. Supabase: run the SQL files once

In Supabase -> SQL Editor, run in order (each is safe to run twice):

1. `setup/01-supabase-migration.sql`: hours, highlights, review keywords.
2. `setup/04-directory-migration.sql`: the extra facts per category,
   class schedule, links, and the `leads` table.

Pages work before step 2; they just hide what they don't have.

## 3. Vercel settings

Settings -> Environment Variables (tick Production and Preview):

| Name | What for |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your data |
| `ADMIN_PASSWORD` | Locks `/admin`. Without it, anyone with the link can open it |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional: shows lead counts on the admin page |

## The 12 templates

The business's Google category picks the template (`lib/categories.ts`).
One per row of the sheet "shop category / website templates (vRB)":

| Row | Template | File | Business page shows |
|---|---|---|---|
| 1 | Beauty salons & barbers (like Fresha) | `beauty.tsx` | Service menu with a Book button each, gallery, review themes |
| 2 | Automotive | `auto.tsx` | Services, supported brands, quote form |
| 3 | Home maintenance | `home.tsx` | Emergency bar, areas covered, quote form, verified badge |
| 4 | Dentists & clinics | `clinic.tsx` | Credentials, specialties, languages, booking form |
| 5 | Restaurants (like TheFork) | `restaurant.tsx` | Menu, photos, hours, rating |
| 5 | Cafés | `coffee-shop.tsx` | Menu, photos, hours |
| 6 | Fitness & Pilates (like ClassPass) | `fitness.tsx` | Week's classes, facilities, memberships, trial form |
| 7 | Pet services | `pet.tsx` | Pets they see, services, booking form |
| 8 | Weddings & events (like The Knot) | `events.tsx` | Portfolio, packages, date check |
| 9 | Education (like Superprof) | `education.tsx` | Subjects, credentials, class form |
| 10 | Electronics & repairs | `repair.tsx` | Repair price list, turnaround, brands, quote form |
| - | General | `general.tsx` | For anything that matches no row |

All files are in `components/templates/`. Every section hides itself
when the business has no data for it, so a page never shows empty boxes.

### Filling the category facts

The scraper fills the basics (name, phone, photos, hours, rating). The
extra facts per category go in the Supabase `attributes` column as JSON,
for example `{"brands": ["Toyota", "Kia"], "emergency": true}`. The keys
for each category are listed in `setup/04-directory-migration.sql`.
The admin page shows "Facts 1/3" so you can see what's missing.

### Changing which template a business gets

Add a word to the right `match` line in `lib/categories.ts`. The
`template` column in Supabase is only used when the category matches
nothing.

## Things worth knowing

- **Landlines get a call button, not WhatsApp.** Mobile prefixes (3, 70,
  71, 76, 78, 79, 81) get WhatsApp; a wa.me link to a landline fails.
- **Forms never touch a server.** They open WhatsApp with the answers
  typed in; the visitor presses send. Only the tap is counted (`leads`).
- **Duplicates** (same phone, or same name in the same area) are marked
  on the admin page.
- **New businesses need no redeploy.** Pages are made on first visit,
  then refreshed at most every 10 minutes. The admin page is always live.
- **Nothing is indexed by Google** until `ALLOW_INDEXING=1`.
- `public/samples/` is only for `USE_SAMPLE_DATA`.
