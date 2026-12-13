/**
 * English and Arabic. Every word a visitor reads comes from here, so the
 * two versions can never drift apart: a missing Arabic line is a type error.
 *
 * Business data (names, reviews, menus) is shown as Google or the owner
 * wrote it. Only the site's own words are translated.
 */

export type Lang = "en" | "ar";
export const LANGS: Lang[] = ["en", "ar"];

/** A piece of text in both languages. */
export type L = { en: string; ar: string };

export const isRtl = (lang: Lang) => lang === "ar";
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

/** Pick the right language from a bilingual pair. */
export const tr = (text: L, lang: Lang) => text[lang];

/**
 * A link inside the site, in the right language.
 * English lives at the root (/beirut-salon-x1y2), Arabic under /ar.
 */
export function href(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === "en") return clean;
  return clean === "/" ? "/ar" : `/ar${clean}`;
}

/** The same page in the other language, for the language switch. */
export function otherLangHref(lang: Lang, path: string): string {
  const english = lang === "ar" ? path.replace(/^\/ar(?=\/|$)/, "") || "/" : path;
  return lang === "ar" ? english : href("ar", english);
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** Numbers stay in Latin digits (as most Lebanese sites do) unless asked. */
export const arabicDigits = (s: string) => s.replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

const DAY_NAMES: Record<string, string> = {
  Monday: "الاثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
  Friday: "الجمعة",
  Saturday: "السبت",
  Sunday: "الأحد",
  "Every day": "كل يوم",
};

export function dayName(day: string, lang: Lang): string {
  return lang === "ar" ? (DAY_NAMES[day] ?? day) : day;
}

/** "9 AM – 7 PM" -> "9 ص – 7 م"; "Closed" -> "مغلق". */
export function hoursText(text: string, lang: Lang): string {
  if (lang === "en") return text;
  return text
    .replace(/open 24 hours/i, "مفتوح 24 ساعة")
    .replace(/^closed$/i, "مغلق")
    .replace(/\bAM\b/g, "ص")
    .replace(/\bPM\b/g, "م");
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Arabic count words: 1 review, 2 reviews, 3-10 reviews, 11+ reviews. */
function arCount(n: number, one: string, two: string, few: string, many: string) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const dict = {
  en: {
    // Site
    tagline: "Find trusted local businesses in Lebanon",
    homeTitle: "Find the right place, near you",
    homeIntro: "Salons, garages, clinics, restaurants and more. Real ratings from Google, and you reach the business directly on WhatsApp.",
    language: "العربية",
    languageLabel: "Read in Arabic",
    skip: "Skip to content",

    // Search and filters
    searchPlaceholder: "Search a business, service or area",
    search: "Search",
    allAreas: "All of Lebanon",
    allCategories: "All categories",
    location: "Location",
    filters: "Filters",
    clearFilters: "Clear filters",
    showResults: (n: number) => `Show ${n} ${plural(n, "result", "results")}`,
    results: (n: number) => `${n} ${plural(n, "place", "places")}`,
    noResults: "Nothing matches those filters. Try removing one.",
    sortBy: "Sort by",
    sortBest: "Best match",
    sortRating: "Top rated",
    sortReviews: "Most reviewed",
    sortDistance: "Nearest",
    nearMe: "Near me",
    locating: "Finding you…",
    locationDenied: "Location is off. Turn it on to sort by distance.",
    rating4: "4.0+ rating",
    rating45: "4.5+ rating",
    openNow: "Open now",
    any: "Any",
    yes: "Yes",

    // Directory sections
    categories: "Categories",
    browseCategories: "Browse by category",
    topRated: "Top rated",
    topRatedIn: (place: string) => `Top rated in ${place}`,
    popularServices: "Popular services",
    popularProviders: "Popular providers",
    problemType: "What do you need fixed?",
    cuisines: "Cuisines",
    trending: "Trending now",
    onTheMap: "On the map",
    vendorTypes: "Vendor types",
    inspiration: "Inspiration",
    featuredVendors: "Featured vendors",
    subjects: "Subjects",
    learningModes: "How you'd like to learn",
    tutors: "Tutors and centres",
    browseByCity: "Browse by city",
    inCity: (cat: string, city: string) => `${cat} in ${city}`,
    inLebanon: (cat: string) => `${cat} in Lebanon`,
    seeAll: "See all",
    seeAllIn: (cat: string) => `See all ${cat.toLowerCase()}`,
    placesCount: (n: number) => `${n} ${plural(n, "place", "places")}`,
    everythingIn: (city: string) => `Everything in ${city}`,
    home: "Home",
    lebanon: "Lebanon",

    // Listing cards
    verified: "Verified",
    reviewsCount: (n: number) => `${n} ${plural(n, "review", "reviews")}`,
    kmAway: (km: string) => `${km} km away`,
    from: (price: string) => `from ${price}`,

    // Business page
    getDirections: "Get directions",
    call: "Call",
    fromReviews: (n: number) => `from ${n} ${plural(n, "review", "reviews")}`,
    reviewsOnGoogle: (n: number) => `${n} ${plural(n, "review", "reviews")} on Google`,
    mentionsCount: (n: number) => `${n} ${plural(n, "mention", "mentions")}`,
    openingHours: "Opening hours",
    hoursAndLocation: "Hours and location",
    findUs: "Find us",
    comeFindUs: "Come and find us",
    whereToFindUs: "Where to find us",
    comeBy: "Come by",
    about: "About",
    aboutShop: "About the shop",
    photos: "Photos",
    portfolio: "Portfolio",
    book: "Book",
    bookService: (s: string) => `Book ${s}`,
    callAhead: "Call ahead to check today's hours.",
    landlineQuote: "This number is a landline, so call to ask for a quote.",
    chooseOne: "Choose one",
    seeMenu: "See the menu",
    bookOnline: "Book online",
    memberships: "Memberships",
    seeMemberships: "See memberships",
    website: "Website",
    classSchedule: "Class schedule",
    freeTrial: "Free trial class",
    details: "Details",
    credentials: "Credentials",
    verifiedContact: "Verified contact",
    verifiedNote: "Name, location and phone checked by our team.",
    turnaround: "Typical turnaround",
    reviewThemes: "Review themes",
    mentionsSource: "Keywords from Google reviews. We never write or edit reviews.",
    sourceLine: "Information from Google Maps",
    sourceUpdated: (date: string) => `Reviews updated ${date}`,
    seeOnGoogle: "See on Google Maps",
    claimLine: "Is this your business? Contact us to update it.",
    backTo: (cat: string) => `Back to ${cat.toLowerCase()}`,
    preview: "This page is part of an independent directory, not the business's official website.",
    priceBand: ["", "$", "$$", "$$$", "$$$$"],
    priceRange: "Price range",
    lovedByRegulars: "Loved by regulars",
    callAheadClasses: "Call ahead to check class times.",
    mapOf: (name: string) => `Map showing ${name}`,
    outOf5: (r: string) => `${r} out of 5`,

    // Words used by one template each
    emergencyBanner: "Emergency call-outs available",
    callNow: "Call now",
    areasWeCover: "Areas we cover",
    basedIn: (area: string) => `Based in ${area}`,
    whyChoose: "Good to know",
    aboutClinic: "About the clinic",
    bookAVisit: "Book a visit",
    timetable: "This week's classes",
    trialBanner: "Your first class is free",
    tryAClass: "Try a class",
    whatWeOffer: "What we offer",
    petsWeCareFor: "Pets we care for",
    byAppointment: "By appointment",
    repairMenu: "Repair menu",
    repair: "Repair",
    price: "Price",
    devicesWeFix: "Devices we fix",
    brandsWeFix: "Brands we fix",
    getAQuote: "Get a quote",

    // Hours
    everyDay: "Every day",
    openAllDay: "Open now, 24 hours",
    openUntil: (t: string) => `Open now until ${t}`,
    closedOpens: (when: string) => `Closed now, opens ${when}`,
    tomorrow: "tomorrow",
    closedNow: "Closed now",

    // Generated About text: only facts the data proves.
    aboutIs: (name: string, a: string, cat: string, area?: string) =>
      area ? `${name} is ${a} ${cat} in ${area}.` : `${name} is ${a} ${cat}.`,
    aboutWelcome: (name: string) => `Welcome to ${name}.`,
    aboutRated: (r: string, n: number) => `Rated ${r} out of 5 by ${n} people on Google.`,
    aboutMentions: (list: string) => `Regulars keep mentioning the ${list}.`,
    and: "and",

    notFoundTitle: "Nothing here",
    notFoundText: "This link doesn't match any business page.",
    notFoundBack: "Go to the admin page",
  },
  ar: {
    tagline: "اعثر على أفضل المحلات والخدمات في لبنان",
    homeTitle: "اعثر على المكان المناسب، بالقرب منك",
    homeIntro: "صالونات، كاراجات، عيادات، مطاعم والمزيد. تقييمات حقيقية من غوغل، وتتواصل مع المحل مباشرة على واتساب.",
    language: "English",
    languageLabel: "Read in English",
    skip: "انتقل إلى المحتوى",

    searchPlaceholder: "ابحث عن محل، خدمة أو منطقة",
    search: "بحث",
    allAreas: "كل لبنان",
    allCategories: "كل الفئات",
    location: "المنطقة",
    filters: "الفلاتر",
    clearFilters: "مسح الفلاتر",
    showResults: (n: number) => `عرض ${arCount(n, "نتيجة واحدة", "نتيجتين", "نتائج", "نتيجة")}`,
    results: (n: number) => arCount(n, "مكان واحد", "مكانان", "أماكن", "مكانًا"),
    noResults: "لا توجد نتائج لهذه الفلاتر. جرّب إزالة أحدها.",
    sortBy: "الترتيب",
    sortBest: "الأنسب",
    sortRating: "الأعلى تقييمًا",
    sortReviews: "الأكثر مراجعات",
    sortDistance: "الأقرب",
    nearMe: "بالقرب مني",
    locating: "جارٍ تحديد موقعك…",
    locationDenied: "خدمة الموقع متوقفة. فعّلها للترتيب حسب المسافة.",
    rating4: "تقييم 4.0 وأكثر",
    rating45: "تقييم 4.5 وأكثر",
    openNow: "مفتوح الآن",
    any: "الكل",
    yes: "نعم",

    categories: "الفئات",
    browseCategories: "تصفّح حسب الفئة",
    topRated: "الأعلى تقييمًا",
    topRatedIn: (place: string) => `الأعلى تقييمًا في ${place}`,
    popularServices: "الخدمات الأكثر طلبًا",
    popularProviders: "الأكثر طلبًا",
    problemType: "ماذا تريد أن تصلح؟",
    cuisines: "المطابخ",
    trending: "الرائج الآن",
    onTheMap: "على الخريطة",
    vendorTypes: "أنواع الخدمات",
    inspiration: "أفكار وإلهام",
    featuredVendors: "مزوّدون مميّزون",
    subjects: "المواد",
    learningModes: "كيف تحب أن تتعلّم",
    tutors: "أساتذة ومراكز",
    browseByCity: "تصفّح حسب المدينة",
    inCity: (cat: string, city: string) => `${cat} في ${city}`,
    inLebanon: (cat: string) => `${cat} في لبنان`,
    seeAll: "عرض الكل",
    seeAllIn: (cat: string) => `عرض كل ${cat}`,
    placesCount: (n: number) => arCount(n, "مكان واحد", "مكانان", "أماكن", "مكانًا"),
    everythingIn: (city: string) => `كل شيء في ${city}`,
    home: "الرئيسية",
    lebanon: "لبنان",

    verified: "موثّق",
    reviewsCount: (n: number) => arCount(n, "مراجعة واحدة", "مراجعتان", "مراجعات", "مراجعة"),
    kmAway: (km: string) => `على بعد ${km} كم`,
    from: (price: string) => `ابتداءً من ${price}`,

    getDirections: "الاتجاهات",
    call: "اتصل",
    fromReviews: (n: number) => `من ${arCount(n, "مراجعة واحدة", "مراجعتين", "مراجعات", "مراجعة")}`,
    reviewsOnGoogle: (n: number) => `${arCount(n, "مراجعة واحدة", "مراجعتان", "مراجعات", "مراجعة")} على غوغل`,
    mentionsCount: (n: number) => arCount(n, "ذكر واحد", "ذكران", "مرات", "مرة"),
    openingHours: "ساعات العمل",
    hoursAndLocation: "ساعات العمل والموقع",
    findUs: "موقعنا",
    comeFindUs: "زورونا",
    whereToFindUs: "أين تجدوننا",
    comeBy: "مرّوا علينا",
    about: "نبذة",
    aboutShop: "عن المحل",
    photos: "الصور",
    portfolio: "معرض الأعمال",
    book: "احجز",
    bookService: (s: string) => `احجز ${s}`,
    callAhead: "اتصل للتأكد من ساعات العمل اليوم.",
    landlineQuote: "هذا رقم أرضي، لذا اتصل لطلب عرض سعر.",
    chooseOne: "اختر واحدًا",
    seeMenu: "عرض القائمة",
    bookOnline: "احجز أونلاين",
    memberships: "الاشتراكات",
    seeMemberships: "عرض الاشتراكات",
    website: "الموقع الإلكتروني",
    classSchedule: "جدول الحصص",
    freeTrial: "حصة تجريبية مجانية",
    details: "التفاصيل",
    credentials: "المؤهلات",
    verifiedContact: "معلومات اتصال موثّقة",
    verifiedNote: "تحقّق فريقنا من الاسم والموقع ورقم الهاتف.",
    turnaround: "مدة التصليح المعتادة",
    reviewThemes: "مواضيع المراجعات",
    mentionsSource: "كلمات من مراجعات غوغل. لا نكتب المراجعات ولا نعدّلها أبدًا.",
    sourceLine: "المعلومات من خرائط غوغل",
    sourceUpdated: (date: string) => `آخر تحديث للمراجعات ${date}`,
    seeOnGoogle: "عرض على خرائط غوغل",
    claimLine: "هل هذا محلّك؟ تواصل معنا لتحديث المعلومات.",
    backTo: (cat: string) => `العودة إلى ${cat}`,
    preview: "هذه الصفحة جزء من دليل مستقل، وليست الموقع الرسمي للمحل.",
    priceBand: ["", "$", "$$", "$$$", "$$$$"],
    priceRange: "الأسعار",
    lovedByRegulars: "محبوب من الزبائن الدائمين",
    callAheadClasses: "اتصل للتأكد من مواعيد الصفوف.",
    mapOf: (name: string) => `خريطة تظهر ${name}`,
    outOf5: (r: string) => `${r} من 5`,

    emergencyBanner: "خدمة طوارئ متوفرة",
    callNow: "اتصل الآن",
    areasWeCover: "المناطق التي نغطيها",
    basedIn: (area: string) => `مقرّنا في ${area}`,
    whyChoose: "معلومات مفيدة",
    aboutClinic: "عن العيادة",
    bookAVisit: "احجز موعدًا",
    timetable: "حصص هذا الأسبوع",
    trialBanner: "حصتك الأولى مجانية",
    tryAClass: "جرّب حصة",
    whatWeOffer: "ماذا نقدّم",
    petsWeCareFor: "الحيوانات التي نهتم بها",
    byAppointment: "بموعد مسبق",
    repairMenu: "لائحة التصليحات",
    repair: "التصليح",
    price: "السعر",
    devicesWeFix: "الأجهزة التي نصلّحها",
    brandsWeFix: "الماركات التي نصلّحها",
    getAQuote: "اطلب عرض سعر",

    everyDay: "كل يوم",
    openAllDay: "مفتوح الآن، 24 ساعة",
    openUntil: (t: string) => `مفتوح الآن حتى ${t}`,
    closedOpens: (when: string) => `مغلق الآن، يفتح ${when}`,
    tomorrow: "غدًا",
    closedNow: "مغلق الآن",

    aboutIs: (name: string, _a: string, cat: string, area?: string) =>
      area ? `${name}: ${cat} في ${area}.` : `${name}: ${cat}.`,
    aboutWelcome: (name: string) => `أهلًا بكم في ${name}.`,
    aboutRated: (r: string, n: number) => `تقييمه ${r} من 5 من ${arCount(n, "شخص واحد", "شخصين", "أشخاص", "شخصًا")} على غوغل.`,
    aboutMentions: (list: string) => `يذكر الزبائن دائمًا: ${list}.`,
    and: "و",

    notFoundTitle: "لا شيء هنا",
    notFoundText: "هذا الرابط لا يطابق صفحة أي محل.",
    notFoundBack: "اذهب إلى صفحة الإدارة",
  },
} satisfies Record<Lang, Record<string, unknown>>;

export type Dict = (typeof dict)["en"];

/** All the site's words in one language. */
export const t = (lang: Lang): Dict => dict[lang] as Dict;
