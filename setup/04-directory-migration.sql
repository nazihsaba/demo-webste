-- Run once in the Supabase SQL Editor (Supabase -> SQL Editor -> New query).
-- Adds what the directory needs. Safe to run twice. Nothing is deleted.

-- 1. Directory fields on each business. All optional: the site hides a
--    filter or section until at least one business has the data.
alter table businesses add column if not exists price_level        smallint;    -- 1 to 4, shown as $ to $$$$
alter table businesses add column if not exists verified           boolean default false; -- name, place and phone checked by you
alter table businesses add column if not exists attributes         jsonb;       -- category facts, see below
alter table businesses add column if not exists schedule           jsonb;       -- fitness timetable, see below
alter table businesses add column if not exists website            text;
alter table businesses add column if not exists menu_url           text;
alter table businesses add column if not exists booking_url        text;
alter table businesses add column if not exists reviews_updated_at timestamptz; -- when rating/reviews were copied from Google

-- attributes examples (any key can be left out):
--   salon:     {"gender": ["Women", "Men"], "stylists": ["Rana", "Joe"], "services": ["Haircut", "Nails"]}
--   garage:    {"brands": ["Toyota", "Kia"], "repair_types": ["Brakes", "Car AC"]}
--   home:      {"trades": ["Plumbing"], "service_areas": ["Beirut", "Metn"], "emergency": true}
--   clinic:    {"specialties": ["Orthodontist"], "languages": ["Arabic", "English", "French"],
--               "qualifications": ["DDS, Lebanese University", "Member of the Lebanese Dental Association"]}
--   food:      {"cuisine": ["Lebanese", "Seafood"], "dietary": ["Vegetarian", "Vegan"]}
--   fitness:   {"class_types": ["Reformer Pilates"], "amenities": ["Showers", "Parking"],
--               "membership": ["Monthly", "10-class pack"], "trial": true}
--   pet:       {"pet_services": ["Grooming"], "pet_types": ["Dogs", "Cats"], "appointments": true}
--   events:    {"vendor_types": ["Venue"], "capacity": 350}
--   education: {"subjects": ["Maths", "Physics"], "age_groups": ["Teenager"], "formats": ["Online", "In person"],
--               "languages": ["English"], "qualifications": ["MSc Physics, AUB"]}
--   repair:    {"devices": ["Phones", "Laptops"], "brands": ["Apple", "Samsung"], "repair_types": ["Screen"],
--               "turnaround": "Same day for most screens"}
--
-- schedule example (fitness):
--   [{"day": "Monday", "time": "7:00 PM", "name": "Reformer Pilates"},
--    {"day": "Wednesday", "time": "8:00 AM", "name": "Mat Pilates", "note": "Beginners"}]

-- 2. Lead tracking (checklist P1): one row per WhatsApp tap, call tap,
--    quote form or booking sent from a business page.
create table if not exists leads (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  slug        text not null,
  action      text not null check (action in ('whatsapp', 'call', 'quote', 'booking', 'directions', 'website', 'menu')),
  lang        text check (lang in ('en', 'ar')),
  path        text
);
create index if not exists leads_slug_created on leads (slug, created_at desc);

-- Visitors may ADD a lead row, but nobody can read leads with the public
-- key. You read them in Supabase (Table Editor -> leads), which uses your
-- admin access.
alter table leads enable row level security;
drop policy if exists "anyone can record a lead" on leads;
create policy "anyone can record a lead" on leads for insert to anon with check (true);

-- 3. Useful queries (run them on their own when you need them).

-- Leads per business, last 30 days:
-- select slug, action, count(*) from leads
-- where created_at > now() - interval '30 days'
-- group by slug, action order by count(*) desc;

-- Possible duplicates (same phone number). The site already shows only
-- one of each, but you may want to delete the extra row:
-- select right(regexp_replace(phone, '\D', '', 'g'), 8) as phone8, array_agg(slug), count(*)
-- from businesses where phone is not null
-- group by phone8 having count(*) > 1;
