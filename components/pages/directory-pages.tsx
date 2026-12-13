import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryList } from "@/components/directory/directory-list";
import {
  AreaMap,
  CardRow,
  CategoryTiles,
  CityLinks,
  CuisineTiles,
  DirectoryShell,
  Inspiration,
  LearningModes,
  QuickPicks,
  SearchHero,
  SectionTitle,
} from "@/components/directory/sections";
import { toCard, type Card } from "@/lib/cards";
import { CATEGORIES, categoryBySlug, citiesOf, paths, type Category, type City } from "@/lib/directory";
import { getAllBusinesses } from "@/lib/get-business";
import { href, t, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/* ------------------------------------------------------------------ */
/* Shared data                                                          */
/* ------------------------------------------------------------------ */

async function load(lang: Lang) {
  const { businesses, problem } = await getAllBusinesses();
  const cards = businesses.map((b) => toCard(b, lang)).sort((a, b) => b.score - a.score);
  return { cards, cities: citiesOf(businesses), problem };
}

function countsAndPhotos(cards: Card[]) {
  const counts: Record<string, number> = {};
  const photos: Record<string, string | undefined> = {};
  for (const c of cards) {
    if (!c.categorySlug) continue;
    counts[c.categorySlug] = (counts[c.categorySlug] ?? 0) + 1;
    photos[c.categorySlug] ??= c.image;
  }
  return { counts, photos };
}

/** Both languages of a page, for search engines (hreflang). */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return { canonical: href(lang, path), languages: { en: path, ar: href("ar", path) } };
}

const Problem = ({ text }: { text?: string }) =>
  text ? <p className="mx-auto mt-8 max-w-6xl rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">{text}</p> : null;

/* ------------------------------------------------------------------ */
/* Home: /                                                              */
/* ------------------------------------------------------------------ */

export function homeMetadata(lang: Lang): Metadata {
  const d = t(lang);
  return {
    title: { absolute: `${SITE.name[lang]} · ${d.tagline}` },
    description: d.homeIntro,
    alternates: alternates(lang, "/"),
  };
}

export async function HomePage({ lang }: { lang: Lang }) {
  const d = t(lang);
  const { cards, cities, problem } = await load(lang);
  const { counts, photos } = countsAndPhotos(cards);
  const top = cards.filter((c) => c.rating !== undefined).slice(0, 8);

  return (
    <DirectoryShell lang={lang} path="/">
      <SearchHero lang={lang} title={d.homeTitle} intro={d.homeIntro} cities={cities} />
      <Problem text={problem} />

      <section className="mx-auto max-w-6xl px-6 pt-14">
        <SectionTitle>{d.browseCategories}</SectionTitle>
        <CategoryTiles lang={lang} counts={counts} photos={photos} />
      </section>

      {top.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16">
          <SectionTitle>{d.topRated}</SectionTitle>
          {/* One card style on mixed rows, so the row lines up. */}
          <CardRow cards={top} lang={lang} family="appointments" />
        </section>
      ) : null}

      {cities.length ? (
        <section className="mx-auto max-w-6xl px-6 pt-16">
          <SectionTitle>{d.browseByCity}</SectionTitle>
          <CityLinks lang={lang} cities={cities} />
        </section>
      ) : null}
    </DirectoryShell>
  );
}

/* ------------------------------------------------------------------ */
/* /lb/[place]: a category across Lebanon, or everything in one city    */
/* ------------------------------------------------------------------ */

export async function placeParams() {
  const { businesses } = await getAllBusinesses();
  return [...CATEGORIES.map((c) => c.slug), ...citiesOf(businesses).map((c) => c.slug)].map((place) => ({ place }));
}

export async function cityCategoryParams() {
  const { businesses } = await getAllBusinesses();
  const seen = new Set<string>();
  for (const b of businesses) {
    const cat = CATEGORIES.find((c) => c.kinds.includes(b.kind));
    const city = citiesOf([b])[0];
    if (cat && city) seen.add(`${city.slug}/${cat.slug}`);
  }
  return [...seen].map((s) => {
    const [place, category] = s.split("/");
    return { place, category };
  });
}

async function findCity(slug: string): Promise<City | undefined> {
  const { businesses } = await getAllBusinesses();
  return citiesOf(businesses).find((c) => c.slug === decodeURIComponent(slug));
}

export async function placeMetadata(lang: Lang, place: string): Promise<Metadata> {
  const d = t(lang);
  const cat = categoryBySlug(place);
  if (cat) return { title: d.inLebanon(cat.name[lang]), description: cat.intro[lang], alternates: alternates(lang, paths.category(cat.slug)) };
  const city = await findCity(place);
  if (!city) return {};
  return { title: d.everythingIn(city.name), alternates: alternates(lang, paths.city(city.slug)) };
}

export async function PlacePage({ lang, place }: { lang: Lang; place: string }) {
  const cat = categoryBySlug(place);
  if (cat) return <CategoryPage lang={lang} category={cat} />;
  const city = await findCity(place);
  if (!city) notFound();
  return <CityPage lang={lang} city={city} />;
}

export async function cityCategoryMetadata(lang: Lang, place: string, category: string): Promise<Metadata> {
  const cat = categoryBySlug(category);
  const city = await findCity(place);
  if (!cat || !city) return {};
  return {
    title: t(lang).inCity(cat.name[lang], city.name),
    description: cat.intro[lang],
    alternates: alternates(lang, paths.cityCategory(city.slug, cat.slug)),
  };
}

export async function CityCategoryPage({ lang, place, category }: { lang: Lang; place: string; category: string }) {
  const cat = categoryBySlug(category);
  const city = await findCity(place);
  if (!cat || !city) notFound();
  return <CategoryPage lang={lang} category={cat} city={city} />;
}

/* ------------------------------------------------------------------ */
/* One category, optionally in one city                                 */
/* ------------------------------------------------------------------ */

async function CategoryPage({ lang, category, city }: { lang: Lang; category: Category; city?: City }) {
  const d = t(lang);
  const { cards: all, cities, problem } = await load(lang);
  const inCat = all.filter((c) => c.categorySlug === category.slug);
  const cards = city ? inCat.filter((c) => c.areaSlug === city.slug) : inCat;
  const name = category.name[lang];
  const path = city ? paths.cityCategory(city.slug, category.slug) : paths.category(category.slug);
  const crumbs = [{ label: name, path: paths.category(category.slug) }, ...(city ? [{ label: city.name, path }] : [])];
  const catCities = cities.filter((c) => inCat.some((x) => x.areaSlug === c.slug)).map((c) => ({ ...c, count: inCat.filter((x) => x.areaSlug === c.slug).length }));
  const many = cards.length > 6;
  const rated = cards.filter((c) => c.rating !== undefined);
  const mostReviewed = [...rated].sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0));

  // Sheet "Reusable Directory Themes", column "Homepage sections".
  const familySections: Record<Category["family"], React.ReactNode> = {
    appointments: (
      <>
        <QuickPicks lang={lang} picks={category.quickPicks} basePath={path} title={d.popularServices} />
        {many ? (
          <div className="mt-12">
            <SectionTitle>{city ? d.topRatedIn(city.name) : d.topRated}</SectionTitle>
            <CardRow cards={rated.slice(0, 4)} lang={lang} family={category.family} />
          </div>
        ) : null}
      </>
    ),
    quote: (
      <>
        <QuickPicks lang={lang} picks={category.quickPicks} basePath={path} title={d.problemType} />
        {many ? (
          <div className="mt-12">
            <SectionTitle>{d.popularProviders}</SectionTitle>
            <CardRow cards={mostReviewed.slice(0, 4)} lang={lang} columns={2} family="quote" />
          </div>
        ) : null}
      </>
    ),
    food: (
      <>
        <div>
          <SectionTitle>{d.cuisines}</SectionTitle>
          <CuisineTiles lang={lang} cards={cards} basePath={path} />
        </div>
        <div className="mt-12">
          <SectionTitle>{d.trending}</SectionTitle>
          <AreaMap lang={lang} cards={mostReviewed.length ? mostReviewed : cards} />
        </div>
      </>
    ),
    events: (
      <>
        <QuickPicks lang={lang} picks={category.quickPicks} basePath={path} title={d.vendorTypes} />
        <div className="mt-12">
          <Inspiration lang={lang} cards={cards} />
        </div>
        {many ? (
          <div className="mt-12">
            <SectionTitle>{d.featuredVendors}</SectionTitle>
            <CardRow cards={rated.slice(0, 3)} lang={lang} columns={3} family="events" />
          </div>
        ) : null}
      </>
    ),
    education: (
      <>
        <QuickPicks lang={lang} picks={category.quickPicks} basePath={path} title={d.subjects} />
        <div className="mt-10">
          <LearningModes lang={lang} cards={cards} basePath={path} />
        </div>
      </>
    ),
  };

  return (
    <DirectoryShell lang={lang} path={path} crumbs={crumbs} family={category.family}>
      <SearchHero
        lang={lang}
        compact
        title={city ? d.inCity(name, city.name) : name}
        intro={category.intro[lang]}
        cities={[]}
        form={false}
      />
      <Problem text={problem} />

      <section className="mx-auto max-w-6xl px-6 pt-10">{familySections[category.family]}</section>

      <section className="mx-auto max-w-6xl px-6 pt-14" aria-labelledby="all">
        <SectionTitle>
          <span id="all">{category.family === "education" ? d.tutors : d.results(cards.length)}</span>
        </SectionTitle>
        <DirectoryList cards={cards} lang={lang} categorySlug={category.slug} fixedArea={city?.slug} />
      </section>

      {!city && catCities.length > 1 ? (
        <section className="mx-auto max-w-6xl px-6 pt-16">
          <SectionTitle>{d.browseByCity}</SectionTitle>
          <CityLinks lang={lang} cities={catCities} category={category} />
        </section>
      ) : null}
    </DirectoryShell>
  );
}

/* ------------------------------------------------------------------ */
/* One city, every category                                             */
/* ------------------------------------------------------------------ */

async function CityPage({ lang, city }: { lang: Lang; city: City }) {
  const d = t(lang);
  const { cards: all, problem } = await load(lang);
  const cards = all.filter((c) => c.areaSlug === city.slug);
  const { counts, photos } = countsAndPhotos(cards);
  const path = paths.city(city.slug);

  return (
    <DirectoryShell lang={lang} path={path} crumbs={[{ label: city.name, path }]}>
      <SearchHero lang={lang} compact title={d.everythingIn(city.name)} cities={[]} form={false} />
      <Problem text={problem} />
      {Object.keys(counts).length ? (
        <section className="mx-auto max-w-6xl px-6 pt-12">
          <SectionTitle>{d.browseCategories}</SectionTitle>
          <CategoryTiles lang={lang} counts={counts} photos={photos} city={city} />
        </section>
      ) : null}
      <section className="mx-auto max-w-6xl px-6 pt-14">
        <SectionTitle>{d.results(cards.length)}</SectionTitle>
        <DirectoryList cards={cards} lang={lang} fixedArea={city.slug} />
      </section>
    </DirectoryShell>
  );
}

/* ------------------------------------------------------------------ */
/* /search?q=&area=&category=                                           */
/* ------------------------------------------------------------------ */

export function searchMetadata(lang: Lang): Metadata {
  return { title: t(lang).search, alternates: alternates(lang, "/search"), robots: { index: false } };
}

export async function SearchPage({ lang }: { lang: Lang }) {
  const d = t(lang);
  const { cards, problem } = await load(lang);
  return (
    <DirectoryShell lang={lang} path="/search" crumbs={[{ label: d.search, path: "/search" }]}>
      <Problem text={problem} />
      <section className="mx-auto max-w-6xl px-6 pt-10">
        <h1 className="font-display mb-6 text-3xl font-semibold tracking-tight sm:text-4xl">{d.search}</h1>
        <DirectoryList cards={cards} lang={lang} />
      </section>
    </DirectoryShell>
  );
}
