import type { KindId } from "./categories";
import type { L, Lang } from "./i18n";
import type { Business } from "./types";

/**
 * The directory, as laid out in "shop category / website templates (vRB)".
 *
 *   Sheet "Category Templates"        -> CATEGORIES (one per row)
 *   Sheet "Reusable Directory Themes" -> FAMILIES (five page families)
 *   Sheet "Developer Checklist"       -> see README, section "Checklist"
 *
 * One template engine for every category: each category only says which
 * filters it offers, which facts its business pages show, and which family
 * of listing card and category page it uses.
 */

/* ------------------------------------------------------------------ */
/* Families (sheet "Reusable Directory Themes")                         */
/* ------------------------------------------------------------------ */

export type FamilyId = "appointments" | "quote" | "food" | "events" | "education";

export const FAMILIES: Record<FamilyId, { name: L }> = {
  appointments: { name: { en: "Appointments", ar: "مواعيد" } },
  quote: { name: { en: "Quote marketplaces", ar: "طلب عروض أسعار" } },
  food: { name: { en: "Food discovery", ar: "اكتشاف المطاعم" } },
  events: { name: { en: "Event vendors", ar: "مزوّدو المناسبات" } },
  education: { name: { en: "Education", ar: "تعليم" } },
};

/* ------------------------------------------------------------------ */
/* Category facts (column "Category-specific filters" and "Individual   */
/* business page"). Stored in the Supabase `attributes` JSON column.    */
/* ------------------------------------------------------------------ */

export type AttrType = "list" | "bool" | "number" | "text";

export type AttrDef = {
  label: L;
  /** A shorter or different word for the filter, when it reads better. */
  filterLabel?: L;
  type: AttrType;
};

export const ATTRS = {
  services: { label: { en: "Services", ar: "الخدمات" }, type: "list" },
  stylists: { label: { en: "Stylists", ar: "المصففون" }, filterLabel: { en: "Stylist", ar: "المصفف" }, type: "list" },
  gender: { label: { en: "Welcomes", ar: "يستقبل" }, filterLabel: { en: "Gender", ar: "الجنس" }, type: "list" },
  brands: { label: { en: "Supported brands", ar: "الماركات المدعومة" }, filterLabel: { en: "Brand / make", ar: "الماركة" }, type: "list" },
  repair_types: { label: { en: "Repair types", ar: "أنواع التصليح" }, filterLabel: { en: "Repair type", ar: "نوع التصليح" }, type: "list" },
  trades: { label: { en: "Trades", ar: "المهن" }, filterLabel: { en: "Trade", ar: "المهنة" }, type: "list" },
  service_areas: { label: { en: "Service coverage", ar: "مناطق الخدمة" }, filterLabel: { en: "Service area", ar: "منطقة الخدمة" }, type: "list" },
  emergency: { label: { en: "Emergency call-outs", ar: "خدمة طوارئ" }, type: "bool" },
  specialties: { label: { en: "Specialties", ar: "الاختصاصات" }, filterLabel: { en: "Specialty", ar: "الاختصاص" }, type: "list" },
  languages: { label: { en: "Languages", ar: "اللغات" }, filterLabel: { en: "Language", ar: "اللغة" }, type: "list" },
  qualifications: { label: { en: "Qualifications", ar: "المؤهلات" }, filterLabel: { en: "Qualification", ar: "المؤهل" }, type: "list" },
  cuisine: { label: { en: "Cuisine", ar: "المطبخ" }, type: "list" },
  dietary: { label: { en: "Dietary options", ar: "خيارات غذائية" }, type: "list" },
  class_types: { label: { en: "Classes", ar: "الحصص" }, filterLabel: { en: "Class type", ar: "نوع الحصة" }, type: "list" },
  amenities: { label: { en: "Facilities", ar: "المرافق" }, filterLabel: { en: "Amenities", ar: "المرافق" }, type: "list" },
  membership: { label: { en: "Memberships", ar: "الاشتراكات" }, filterLabel: { en: "Membership", ar: "الاشتراك" }, type: "list" },
  trial: { label: { en: "Free trial class", ar: "حصة تجريبية مجانية" }, type: "bool" },
  pet_services: { label: { en: "Services", ar: "الخدمات" }, filterLabel: { en: "Service", ar: "الخدمة" }, type: "list" },
  pet_types: { label: { en: "Pets welcome", ar: "الحيوانات المرحّب بها" }, filterLabel: { en: "Pet type", ar: "نوع الحيوان" }, type: "list" },
  appointments: { label: { en: "Takes appointments", ar: "يستقبل بمواعيد" }, filterLabel: { en: "Appointment", ar: "بموعد" }, type: "bool" },
  vendor_types: { label: { en: "Vendor type", ar: "نوع الخدمة" }, type: "list" },
  capacity: { label: { en: "Guest capacity", ar: "عدد الضيوف" }, filterLabel: { en: "Capacity", ar: "السعة" }, type: "number" },
  subjects: { label: { en: "Subjects", ar: "المواد" }, filterLabel: { en: "Subject", ar: "المادة" }, type: "list" },
  age_groups: { label: { en: "Age groups", ar: "الفئات العمرية" }, filterLabel: { en: "Age group", ar: "الفئة العمرية" }, type: "list" },
  formats: { label: { en: "Formats", ar: "طريقة التعليم" }, filterLabel: { en: "Online / in person", ar: "أونلاين / حضوري" }, type: "list" },
  devices: { label: { en: "Devices", ar: "الأجهزة" }, filterLabel: { en: "Device", ar: "الجهاز" }, type: "list" },
  turnaround: { label: { en: "Typical turnaround", ar: "مدة التصليح المعتادة" }, type: "text" },
} satisfies Record<string, AttrDef>;

export type AttrKey = keyof typeof ATTRS;

/** Filters that work the same in every category. */
export type CommonFilter = "area" | "price" | "rating" | "open";
export type FilterKey = AttrKey | CommonFilter;

export const COMMON_FILTER_LABELS: Record<CommonFilter, L> = {
  area: { en: "Neighbourhood", ar: "المنطقة" },
  price: { en: "Budget", ar: "الميزانية" },
  rating: { en: "Rating", ar: "التقييم" },
  open: { en: "Open now", ar: "مفتوح الآن" },
};

/* ------------------------------------------------------------------ */
/* Categories (sheet "Category Templates", one entry per row)           */
/* ------------------------------------------------------------------ */

export type Category = {
  /** URL word: /lb/beirut/beauty-salons */
  slug: string;
  rank: number;
  phase: 1 | 2 | 3;
  name: L;
  /** One line under the title on the category page. */
  intro: L;
  family: FamilyId;
  kinds: KindId[];
  /** Column "Category-specific filters", in the sheet's order. */
  filters: FilterKey[];
  /** Column "Individual business page": the facts shown on a profile. */
  facts: AttrKey[];
  /** Quick-pick chips on the category page: popular services, problem types, subjects... */
  quickPicks: L[];
  /** The chips filter this fact. */
  quickPickKey: AttrKey;
  /** Columns "Live design reference" and "Reference URL", for the team. */
  reference: { name: string; url: string };
};

export const CATEGORIES: Category[] = [
  {
    slug: "beauty-salons",
    rank: 1,
    phase: 1,
    name: { en: "Beauty salons & barbers", ar: "صالونات تجميل وحلاقة" },
    intro: { en: "Haircuts, colour, nails and grooming. Pick a service and book on WhatsApp.", ar: "قص شعر، صبغة، أظافر وعناية. اختر الخدمة واحجز على واتساب." },
    family: "appointments",
    kinds: ["beauty"],
    filters: ["services", "stylists", "price", "gender", "area"],
    facts: ["gender", "stylists"],
    quickPicks: [
      { en: "Haircut", ar: "قص شعر" },
      { en: "Blow-dry", ar: "سشوار" },
      { en: "Hair colour", ar: "صبغة" },
      { en: "Nails", ar: "أظافر" },
      { en: "Beard trim", ar: "تشذيب لحية" },
      { en: "Makeup", ar: "مكياج" },
    ],
    quickPickKey: "services",
    reference: { name: "Fresha", url: "https://www.fresha.com" },
  },
  {
    slug: "garages",
    rank: 2,
    phase: 1,
    name: { en: "Garages & car services", ar: "كاراجات وخدمات سيارات" },
    intro: { en: "Mechanics, tyres, AC and diagnostics. Describe the problem, get a quote on WhatsApp.", ar: "ميكانيك، دواليب، تكييف وفحص كمبيوتر. اوصف المشكلة واطلب عرض سعر على واتساب." },
    family: "quote",
    kinds: ["auto"],
    filters: ["brands", "repair_types", "area", "rating"],
    facts: ["brands", "repair_types"],
    quickPicks: [
      { en: "Brakes", ar: "فرامل" },
      { en: "Oil change", ar: "تغيير زيت" },
      { en: "Car AC", ar: "مكيّف السيارة" },
      { en: "Diagnostics", ar: "فحص كمبيوتر" },
      { en: "Tyres", ar: "دواليب" },
      { en: "Battery", ar: "بطارية" },
    ],
    quickPickKey: "repair_types",
    reference: { name: "Automotive directory templates", url: "https://themeforest.net/search/car%20service%20directory" },
  },
  {
    slug: "home-maintenance",
    rank: 3,
    phase: 1,
    name: { en: "Home maintenance", ar: "صيانة المنازل" },
    intro: { en: "Plumbers, electricians, AC and handymen who come to you. Get quotes, compare, choose.", ar: "سمكرية، كهربجية، تكييف وصيانة عامة تجي لعندك. اطلب أسعار، قارن، واختر." },
    family: "quote",
    kinds: ["home"],
    filters: ["trades", "service_areas", "emergency"],
    facts: ["trades", "service_areas", "emergency"],
    quickPicks: [
      { en: "Plumbing", ar: "سمكرة" },
      { en: "Electricity", ar: "كهرباء" },
      { en: "AC repair", ar: "تصليح مكيّفات" },
      { en: "Painting", ar: "دهان" },
      { en: "Locksmith", ar: "أقفال" },
      { en: "Cleaning", ar: "تنظيف" },
    ],
    quickPickKey: "trades",
    reference: { name: "Home services templates", url: "https://themeforest.net/search/home%20services" },
  },
  {
    slug: "dentists-clinics",
    rank: 4,
    phase: 2,
    name: { en: "Dentists & clinics", ar: "أطباء أسنان وعيادات" },
    intro: { en: "Dentists, doctors and therapists, with their qualifications and the languages they speak.", ar: "أطباء أسنان وأطباء ومعالجون، مع مؤهلاتهم واللغات التي يتكلّمونها." },
    family: "appointments",
    kinds: ["clinic"],
    filters: ["specialties", "area", "languages", "qualifications"],
    facts: ["qualifications", "specialties", "languages"],
    quickPicks: [
      { en: "Dentist", ar: "طبيب أسنان" },
      { en: "Orthodontist", ar: "تقويم أسنان" },
      { en: "Dermatologist", ar: "طبيب جلد" },
      { en: "Physiotherapy", ar: "علاج فيزيائي" },
      { en: "Pediatrician", ar: "طبيب أطفال" },
      { en: "Eye care", ar: "عيون" },
    ],
    quickPickKey: "specialties",
    reference: { name: "Doctor directory templates", url: "https://themeforest.net/search/doctor%20directory" },
  },
  {
    slug: "restaurants-cafes",
    rank: 5,
    phase: 2,
    name: { en: "Restaurants & cafés", ar: "مطاعم ومقاهي" },
    intro: { en: "Where to eat and drink, by cuisine, budget and neighbourhood.", ar: "وين تاكل وتشرب، حسب المطبخ والميزانية والمنطقة." },
    family: "food",
    kinds: ["food", "cafe"],
    filters: ["cuisine", "price", "dietary", "area"],
    facts: ["cuisine", "dietary"],
    quickPicks: [
      { en: "Lebanese", ar: "لبناني" },
      { en: "Seafood", ar: "سمك" },
      { en: "Burgers", ar: "برغر" },
      { en: "Sushi", ar: "سوشي" },
      { en: "Coffee", ar: "قهوة" },
      { en: "Desserts", ar: "حلويات" },
    ],
    quickPickKey: "cuisine",
    reference: { name: "TheFork", url: "https://www.thefork.com" },
  },
  {
    slug: "fitness",
    rank: 6,
    phase: 2,
    name: { en: "Fitness & Pilates", ar: "رياضة وبيلاتس" },
    intro: { en: "Gyms, Pilates, yoga and boxing studios. See the classes, ask for a trial.", ar: "نوادي رياضية، بيلاتس، يوغا وملاكمة. شوف الحصص واطلب حصة تجريبية." },
    family: "appointments",
    kinds: ["fitness"],
    filters: ["class_types", "amenities", "membership", "area"],
    facts: ["class_types", "amenities", "membership", "trial"],
    quickPicks: [
      { en: "Pilates", ar: "بيلاتس" },
      { en: "Yoga", ar: "يوغا" },
      { en: "CrossFit", ar: "كروس فيت" },
      { en: "Boxing", ar: "ملاكمة" },
      { en: "Spinning", ar: "سبينينغ" },
      { en: "Personal training", ar: "تدريب خاص" },
    ],
    quickPickKey: "class_types",
    reference: { name: "ClassPass", url: "https://classpass.com" },
  },
  {
    slug: "pet-services",
    rank: 7,
    phase: 2,
    name: { en: "Pet services", ar: "خدمات الحيوانات الأليفة" },
    intro: { en: "Vets, groomers and boarding for dogs, cats and more.", ar: "أطباء بيطريون، تزيين وفنادق للكلاب والقطط وغيرها." },
    family: "appointments",
    kinds: ["pet"],
    filters: ["pet_services", "pet_types", "area", "appointments"],
    facts: ["pet_services", "pet_types", "appointments"],
    quickPicks: [
      { en: "Vet", ar: "طبيب بيطري" },
      { en: "Grooming", ar: "تزيين" },
      { en: "Boarding", ar: "إقامة" },
      { en: "Pet shop", ar: "متجر حيوانات" },
    ],
    quickPickKey: "pet_services",
    reference: { name: "Pet care templates", url: "https://themeforest.net/search/pet%20care" },
  },
  {
    slug: "weddings-events",
    rank: 8,
    phase: 3,
    name: { en: "Weddings & events", ar: "أعراس ومناسبات" },
    intro: { en: "Venues, planners, photographers and florists. See their work, ask if your date is free.", ar: "صالات، منظّمو حفلات، مصوّرون ومنسّقو زهور. شوف شغلهن واسأل اذا تاريخك متاح." },
    family: "events",
    kinds: ["events"],
    filters: ["vendor_types", "price", "capacity", "area"],
    facts: ["vendor_types", "capacity"],
    quickPicks: [
      { en: "Venue", ar: "صالة" },
      { en: "Planner", ar: "منظّم" },
      { en: "Photographer", ar: "مصوّر" },
      { en: "Florist", ar: "زهور" },
      { en: "Catering", ar: "ضيافة" },
      { en: "DJ", ar: "دي جي" },
    ],
    quickPickKey: "vendor_types",
    reference: { name: "The Knot", url: "https://www.theknot.com" },
  },
  {
    slug: "tutors-courses",
    rank: 9,
    phase: 3,
    name: { en: "Education & tutoring", ar: "تعليم ودروس خصوصية" },
    intro: { en: "Tutors, language schools and course centres, online or in person.", ar: "أساتذة خصوصيون، مدارس لغات ومراكز دورات، أونلاين أو حضوري." },
    family: "education",
    kinds: ["education"],
    filters: ["subjects", "age_groups", "languages", "formats"],
    facts: ["qualifications", "subjects", "age_groups", "formats", "languages"],
    quickPicks: [
      { en: "Maths", ar: "رياضيات" },
      { en: "English", ar: "إنكليزي" },
      { en: "French", ar: "فرنسي" },
      { en: "Physics", ar: "فيزياء" },
      { en: "Music", ar: "موسيقى" },
      { en: "Coding", ar: "برمجة" },
    ],
    quickPickKey: "subjects",
    reference: { name: "Superprof", url: "https://www.superprof.com" },
  },
  {
    slug: "electronics-repair",
    rank: 10,
    phase: 3,
    name: { en: "Electronics & repairs", ar: "تصليح إلكترونيات" },
    intro: { en: "Phones, laptops and appliances. Say what broke, get a price and a turnaround time.", ar: "تلفونات، لابتوبات وأدوات كهربائية. قل شو انكسر وخذ السعر والمدة." },
    family: "quote",
    kinds: ["repair"],
    filters: ["devices", "brands", "repair_types", "area"],
    facts: ["devices", "brands", "repair_types", "turnaround"],
    quickPicks: [
      { en: "Phone screen", ar: "شاشة تلفون" },
      { en: "Battery", ar: "بطارية" },
      { en: "Laptop", ar: "لابتوب" },
      { en: "Water damage", ar: "تضرّر بالمي" },
      { en: "Data recovery", ar: "استرجاع بيانات" },
      { en: "Appliances", ar: "أدوات كهربائية" },
    ],
    quickPickKey: "repair_types",
    reference: { name: "Repair templates", url: "https://themeforest.net/search/electronics%20repair" },
  },
];

const BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));
const BY_KIND = new Map<KindId, Category>(CATEGORIES.flatMap((c) => c.kinds.map((k) => [k, c] as const)));

export const categoryBySlug = (slug: string) => BY_SLUG.get(slug);
/** The directory category a business belongs to. Undefined for "everything else". */
export const categoryOf = (b: Pick<Business, "kind">) => BY_KIND.get(b.kind);
export const categoryForKind = (kind: KindId) => BY_KIND.get(kind);

/* ------------------------------------------------------------------ */
/* Reading facts off a business                                         */
/* ------------------------------------------------------------------ */

const asList = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  if (typeof v === "string" && v.trim()) return v.split(/\s*[,;]\s*/).filter(Boolean);
  return [];
};

/** "Lebanese restaurant" -> "Lebanese". "Restaurant" alone -> nothing. */
function cuisineFromCategory(category?: string): string[] {
  if (!category) return [];
  const cut = category.replace(/\s*\b(restaurant|shop|house|bar)\b\s*/gi, " ").replace(/\s+/g, " ").trim();
  return cut && cut.toLowerCase() !== category.toLowerCase().trim() ? [cut] : [category];
}

function petServiceFromCategory(category?: string): string[] {
  if (!category) return [];
  if (/vet|animal hospital/i.test(category)) return ["Vet"];
  if (/groom/i.test(category)) return ["Grooming"];
  if (/board|kennel|hotel|sitter/i.test(category)) return ["Boarding"];
  if (/store|shop|supply/i.test(category)) return ["Pet shop"];
  return [category];
}

/**
 * The values a business has for one fact, as text.
 * Owner-entered data wins. When there is none, a few facts are read from
 * the Google category ("Dentist", "Pilates studio", "Lebanese restaurant")
 * so the filters are useful from day one. Nothing else is guessed.
 */
export function factValues(b: Business, key: AttrKey): string[] {
  const raw = b.attributes?.[key];
  const def = ATTRS[key];

  if (def.type === "bool") return raw === true || raw === "true" || raw === "yes" ? ["yes"] : [];
  if (def.type === "number") {
    const n = typeof raw === "number" ? raw : Number(raw);
    return Number.isFinite(n) && n > 0 ? [String(n)] : [];
  }
  if (def.type === "text") return typeof raw === "string" && raw.trim() ? [raw.trim()] : [];

  const own = asList(raw);
  if (own.length) return own;

  switch (key) {
    case "cuisine":
      return b.kind === "food" ? cuisineFromCategory(b.category) : b.kind === "cafe" && b.category ? [b.category] : [];
    case "pet_services":
      return petServiceFromCategory(b.category);
    case "services":
      return [...(b.category ? [b.category] : []), ...(b.offerings ?? []).map((o) => o.name)];
    case "repair_types":
    case "trades":
    case "specialties":
    case "class_types":
    case "vendor_types":
      return b.category ? [b.category] : [];
    default:
      return [];
  }
}

/** Capacity buckets for the events filter. */
export const CAPACITY_BUCKETS: { id: string; label: L; min: number; max: number }[] = [
  { id: "s", label: { en: "Up to 100 guests", ar: "حتى 100 ضيف" }, min: 0, max: 100 },
  { id: "m", label: { en: "100 to 300 guests", ar: "100 إلى 300 ضيف" }, min: 100, max: 300 },
  { id: "l", label: { en: "300+ guests", ar: "أكثر من 300 ضيف" }, min: 300, max: Infinity },
];

/** Label for a fact in one language. */
export const attrLabel = (key: AttrKey, lang: Lang, forFilter = false) => {
  const def: AttrDef = ATTRS[key];
  return ((forFilter && def.filterLabel) || def.label)[lang];
};

export const filterLabel = (key: FilterKey, lang: Lang) =>
  key in COMMON_FILTER_LABELS ? COMMON_FILTER_LABELS[key as CommonFilter][lang] : attrLabel(key as AttrKey, lang, true);

/* ------------------------------------------------------------------ */
/* Places                                                               */
/* ------------------------------------------------------------------ */

/** "Jal el Dib" -> "jal-el-dib". Arabic letters are kept. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export type City = { slug: string; name: string; count: number };

/** Every area that has at least one business, biggest first. */
export function citiesOf(businesses: Business[]): City[] {
  const map = new Map<string, City>();
  for (const b of businesses) {
    if (!b.area) continue;
    const slug = slugify(b.area);
    if (!slug) continue;
    const c = map.get(slug) ?? { slug, name: b.area, count: 0 };
    c.count++;
    map.set(slug, c);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** A rating that rewards both a high score and many reviews. */
export function score(b: Pick<Business, "rating" | "reviews">): number {
  if (b.rating === undefined) return 0;
  const n = b.reviews ?? 0;
  // Bayesian average: pulls small samples toward 4.2.
  return (b.rating * n + 4.2 * 15) / (n + 15);
}

export const byScore = (a: Business, b: Business) => score(b) - score(a);

/* ------------------------------------------------------------------ */
/* URLs (checklist: "SEO-friendly URLs")                                */
/* ------------------------------------------------------------------ */

/** /lb/beauty-salons, /lb/beirut, /lb/beirut/beauty-salons */
export const paths = {
  category: (cat: string) => `/lb/${cat}`,
  city: (city: string) => `/lb/${city}`,
  cityCategory: (city: string, cat: string) => `/lb/${city}/${cat}`,
  search: (q?: string) => (q ? `/search?q=${encodeURIComponent(q)}` : "/search"),
  business: (slug: string) => `/${slug}`,
};
