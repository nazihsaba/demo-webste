import type { Lang, L } from "./i18n";
import type { TemplateId } from "./types";

/**
 * The kinds of shop, matched from the Google Maps category.
 *
 * Each kind gets one page design (template) and its own words: a garage
 * says "Request a quote", a salon says "Book an appointment". The ten
 * directory categories from the vRB sheet are built from these kinds in
 * lib/directory.ts (restaurants and cafés are one category, two kinds).
 *
 * Matched top to bottom, so order matters: "pet salon" must hit pets
 * before it hits beauty.
 */

export type KindId =
  | "food"
  | "cafe"
  | "pet"
  | "clinic"
  | "beauty"
  | "fitness"
  | "auto"
  | "repair"
  | "home"
  | "events"
  | "education"
  | "other";

/** One question in a WhatsApp request form. */
export type FormField = {
  id: string;
  label: L;
  type: "text" | "textarea" | "select" | "date" | "number";
  options?: L[];
  placeholder?: L;
  required?: boolean;
};

export type Kind = {
  id: KindId;
  template: TemplateId;
  match?: RegExp;
  cta: { whatsapp: L; call: L; message: L };
  /** Heading over the services / menu list. */
  services: L;
  /** Heading over the "people keep mentioning" tags. */
  mentions: L;
  /** Optional request form, sent as one WhatsApp message. */
  form?: { title: L; intro: L; fields: FormField[]; submit: L };
};

const when: FormField = {
  id: "when",
  label: { en: "How soon?", ar: "متى تحتاجها؟" },
  type: "select",
  options: [
    { en: "As soon as possible", ar: "بأسرع وقت" },
    { en: "This week", ar: "هذا الأسبوع" },
    { en: "No rush", ar: "لا عجلة" },
  ],
};

const sendWhatsApp: L = { en: "Send on WhatsApp", ar: "أرسل على واتساب" };
const quoteCta = {
  whatsapp: { en: "Request a quote", ar: "اطلب عرض سعر" },
  call: { en: "Call for a quote", ar: "اتصل لطلب عرض سعر" },
};

export const KINDS: Kind[] = [
  {
    id: "food",
    template: "restaurant",
    match: /restaurant|grill|pizza|sushi|burger|steak|seafood|diner|bistro|kitchen|mezze|shawarma|manakish|food/i,
    cta: {
      whatsapp: { en: "Reserve on WhatsApp", ar: "احجز طاولة على واتساب" },
      call: { en: "Call to reserve", ar: "اتصل لحجز طاولة" },
      message: { en: "Hi {name}, I'd like to book a table for ", ar: "مرحبا {name}، بدي احجز طاولة لـ " },
    },
    services: { en: "From the kitchen", ar: "من المطبخ" },
    mentions: { en: "What guests talk about", ar: "ماذا يقول الضيوف" },
  },
  {
    id: "cafe",
    template: "coffee-shop",
    match: /cafe|café|coffee|\btea\b|juice|dessert|ice cream|yogurt|roaster|pastry|bakery|açaí/i,
    cta: {
      whatsapp: { en: "Order on WhatsApp", ar: "اطلب على واتساب" },
      call: { en: "Call to order", ar: "اتصل للطلب" },
      message: { en: "Hi {name}, I'd like to order ", ar: "مرحبا {name}، بدي اطلب " },
    },
    services: { en: "On the menu", ar: "على القائمة" },
    mentions: { en: "What people mention most", ar: "أكثر ما يذكره الناس" },
  },
  {
    id: "pet",
    template: "pet",
    match: /\bpets?\b|veterinar|\bvet\b|\bdogs?\b|\bcats?\b|groomer|animal|kennel|aquarium/i,
    cta: {
      whatsapp: { en: "Book on WhatsApp", ar: "احجز على واتساب" },
      call: { en: "Call to book", ar: "اتصل للحجز" },
      message: { en: "Hi {name}, I'd like to book ", ar: "مرحبا {name}، بدي احجز " },
    },
    services: { en: "Services", ar: "الخدمات" },
    mentions: { en: "What pet owners mention", ar: "ماذا يذكر أصحاب الحيوانات" },
    form: {
      title: { en: "Book a visit", ar: "احجز موعدًا" },
      intro: { en: "Tell them about your pet. It goes to them as a WhatsApp message.", ar: "خبّرهم عن حيوانك. بتوصلهم كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        {
          id: "pet",
          label: { en: "Your pet", ar: "حيوانك" },
          type: "select",
          options: [
            { en: "Dog", ar: "كلب" },
            { en: "Cat", ar: "قطة" },
            { en: "Bird", ar: "عصفور" },
            { en: "Other", ar: "غير ذلك" },
          ],
          required: true,
        },
        { id: "job", label: { en: "What do they need?", ar: "شو بحاجة؟" }, type: "text", placeholder: { en: "Vaccines, grooming, check-up", ar: "تلقيح، تزيين، فحص" }, required: true },
        { id: "date", label: { en: "Preferred day", ar: "اليوم المفضّل" }, type: "date" },
      ],
    },
  },
  {
    id: "clinic",
    template: "clinic",
    match: /dentist|dental|clinic|doctor|physician|medical|orthodont|dermatolog|physiotherap|optician|optometr|pediatric|gyneco|cardiolog|laborator/i,
    cta: {
      whatsapp: { en: "Book an appointment", ar: "احجز موعدًا" },
      call: { en: "Call to book", ar: "اتصل لحجز موعد" },
      message: { en: "Hi {name}, I'd like to book an appointment for ", ar: "مرحبا {name}، بدي احجز موعد لـ " },
    },
    services: { en: "Treatments", ar: "العلاجات" },
    mentions: { en: "What patients mention", ar: "ماذا يذكر المرضى" },
    form: {
      title: { en: "Book a visit", ar: "احجز موعدًا" },
      intro: { en: "Ask for an appointment. It goes to the clinic as a WhatsApp message.", ar: "اطلب موعد. بيوصل للعيادة كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        { id: "job", label: { en: "What is it for?", ar: "لشو الموعد؟" }, type: "text", placeholder: { en: "Check-up and cleaning", ar: "فحص وتنظيف" }, required: true },
        { id: "date", label: { en: "Preferred day", ar: "اليوم المفضّل" }, type: "date" },
        {
          id: "time",
          label: { en: "Preferred time", ar: "الوقت المفضّل" },
          type: "select",
          options: [
            { en: "Morning", ar: "الصبح" },
            { en: "Afternoon", ar: "بعد الظهر" },
            { en: "Evening", ar: "المسا" },
          ],
        },
      ],
    },
  },
  {
    id: "beauty",
    template: "beauty",
    match: /salon|barber|\bhair|nail|beauty|\bspa\b|lash|brow|make-?up|cosmetic|waxing|aesthetic/i,
    cta: {
      whatsapp: { en: "Book on WhatsApp", ar: "احجز على واتساب" },
      call: { en: "Call to book", ar: "اتصل للحجز" },
      message: { en: "Hi {name}, I'd like to book ", ar: "مرحبا {name}، بدي احجز " },
    },
    services: { en: "Services and prices", ar: "الخدمات والأسعار" },
    mentions: { en: "What clients mention", ar: "ماذا يذكر الزبائن" },
  },
  {
    id: "fitness",
    template: "fitness",
    match: /gym|fitness|pilates|yoga|crossfit|boxing|martial|karate|taekwondo|dance studio|swim|personal trainer|sports club/i,
    cta: {
      whatsapp: { en: "Ask about a trial class", ar: "اسأل عن حصة تجريبية" },
      call: { en: "Call about a trial class", ar: "اتصل لحصة تجريبية" },
      message: { en: "Hi {name}, I'd like to try ", ar: "مرحبا {name}، بدي جرّب " },
    },
    services: { en: "Classes and memberships", ar: "الحصص والاشتراكات" },
    mentions: { en: "What members mention", ar: "ماذا يذكر المشتركون" },
    form: {
      title: { en: "Try a class", ar: "جرّب حصة" },
      intro: { en: "Pick a class and a day. It goes to the studio as a WhatsApp message.", ar: "اختار حصة ونهار. بتوصل للنادي كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        { id: "class", label: { en: "Which class?", ar: "أي حصة؟" }, type: "text", placeholder: { en: "Reformer, yoga, boxing", ar: "ريفورمر، يوغا، ملاكمة" }, required: true },
        { id: "date", label: { en: "Preferred day", ar: "اليوم المفضّل" }, type: "date" },
        {
          id: "level",
          label: { en: "Your level", ar: "مستواك" },
          type: "select",
          options: [
            { en: "First time", ar: "أول مرة" },
            { en: "Some experience", ar: "عندي خبرة بسيطة" },
            { en: "Regular", ar: "بتمرّن دايمًا" },
          ],
        },
      ],
    },
  },
  {
    id: "auto",
    template: "auto",
    match: /\bcar\b|\bcars\b|\bauto|garage|mechanic|\btyres?\b|\btires?\b|body shop|car wash|vehicle|motor|oil change|battery/i,
    cta: { ...quoteCta, message: { en: "Hi {name}, I'd like a quote.", ar: "مرحبا {name}، بدي عرض سعر." } },
    services: { en: "What we fix", ar: "ماذا نصلّح" },
    mentions: { en: "What drivers mention", ar: "ماذا يذكر السائقون" },
    form: {
      title: { en: "Get a quote", ar: "اطلب عرض سعر" },
      intro: { en: "Tell the garage what's wrong. It goes to them as a WhatsApp message.", ar: "قل للكاراج شو المشكلة. بتوصلهم كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        { id: "car", label: { en: "Car make and model", ar: "نوع السيارة وموديلها" }, type: "text", placeholder: { en: "Kia Picanto 2019", ar: "كيا بيكانتو 2019" }, required: true },
        { id: "job", label: { en: "What needs doing?", ar: "شو بدك تصلّح؟" }, type: "textarea", placeholder: { en: "Brakes squeak when I stop", ar: "الفرامل بتصفّر لما وقّف" }, required: true },
        when,
      ],
    },
  },
  {
    id: "repair",
    template: "repair",
    match: /phone|mobile|computer|laptop|electronic|appliance|\btv\b|tablet|printer|repair/i,
    cta: { ...quoteCta, message: { en: "Hi {name}, I'd like a repair quote.", ar: "مرحبا {name}، بدي عرض سعر للتصليح." } },
    services: { en: "Repairs", ar: "التصليحات" },
    mentions: { en: "What customers mention", ar: "ماذا يذكر الزبائن" },
    form: {
      title: { en: "Get a repair quote", ar: "اطلب سعر التصليح" },
      intro: { en: "Say what broke. It goes to the shop as a WhatsApp message.", ar: "قل شو انكسر. بتوصل للمحل كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        { id: "device", label: { en: "Device and brand", ar: "الجهاز والماركة" }, type: "text", placeholder: { en: "iPhone 13", ar: "آيفون 13" }, required: true },
        { id: "job", label: { en: "What's wrong with it?", ar: "شو المشكلة؟" }, type: "textarea", placeholder: { en: "Cracked screen, touch still works", ar: "الشاشة مكسورة، اللمس بعدو شغّال" }, required: true },
        when,
      ],
    },
  },
  {
    id: "home",
    template: "home",
    match: /plumb|electrician|electrical|hvac|air condition|handyman|painter|painting|carpent|locksmith|cleaning|pest control|roof|contractor|renovat|aluminium|aluminum|glass|tiles|solar|generator|maintenance/i,
    cta: { ...quoteCta, message: { en: "Hi {name}, I'd like a quote.", ar: "مرحبا {name}، بدي عرض سعر." } },
    services: { en: "Services", ar: "الخدمات" },
    mentions: { en: "What customers mention", ar: "ماذا يذكر الزبائن" },
    form: {
      title: { en: "Get a quote", ar: "اطلب عرض سعر" },
      intro: { en: "Describe the job. It goes to them as a WhatsApp message.", ar: "اوصف الشغلة. بتوصلهم كرسالة واتساب." },
      submit: sendWhatsApp,
      fields: [
        { id: "job", label: { en: "What needs doing?", ar: "شو الشغلة؟" }, type: "textarea", placeholder: { en: "Kitchen tap leaking under the sink", ar: "حنفية المطبخ عم تنقّط تحت المجلى" }, required: true },
        { id: "where", label: { en: "Your area", ar: "منطقتك" }, type: "text", placeholder: { en: "Achrafieh", ar: "الأشرفية" } },
        when,
      ],
    },
  },
  {
    id: "events",
    template: "events",
    match: /wedding|bridal|event|photograph|videograph|florist|flower|party|catering|\bdj\b|banquet|venue|planner/i,
    cta: {
      whatsapp: { en: "Request availability", ar: "اسأل عن التوفّر" },
      call: { en: "Call to check availability", ar: "اتصل للتأكد من التوفّر" },
      message: { en: "Hi {name}, I'd like to check your availability.", ar: "مرحبا {name}، بدي اعرف اذا في عندكن مواعيد متاحة." },
    },
    services: { en: "Packages", ar: "الباقات" },
    mentions: { en: "What couples mention", ar: "ماذا يذكر العرسان" },
    form: {
      title: { en: "Check a date", ar: "اسأل عن تاريخ" },
      intro: { en: "Ask if your date is free. It goes to them as a WhatsApp message.", ar: "اسأل اذا تاريخك متاح. بتوصلهم كرسالة واتساب." },
      submit: { en: "Ask on WhatsApp", ar: "اسأل على واتساب" },
      fields: [
        { id: "date", label: { en: "Event date", ar: "تاريخ المناسبة" }, type: "date", required: true },
        {
          id: "type",
          label: { en: "Type of event", ar: "نوع المناسبة" },
          type: "select",
          options: [
            { en: "Wedding", ar: "عرس" },
            { en: "Engagement", ar: "خطوبة" },
            { en: "Birthday", ar: "عيد ميلاد" },
            { en: "Corporate", ar: "مناسبة شركة" },
            { en: "Other", ar: "غير ذلك" },
          ],
        },
        { id: "guests", label: { en: "Number of guests", ar: "عدد الضيوف" }, type: "number", placeholder: { en: "150", ar: "150" } },
      ],
    },
  },
  {
    id: "education",
    template: "education",
    match: /school|tutor|academy|institute|course|lesson|language|training cent|learning|education|university|college|teacher/i,
    cta: {
      whatsapp: { en: "Contact the tutor", ar: "تواصل مع الأستاذ" },
      call: { en: "Call about classes", ar: "اتصل للاستفسار عن الصفوف" },
      message: { en: "Hi {name}, I'd like to ask about classes.", ar: "مرحبا {name}، بدي اسأل عن الصفوف." },
    },
    services: { en: "Subjects and courses", ar: "المواد والدورات" },
    mentions: { en: "What students mention", ar: "ماذا يذكر الطلاب" },
    form: {
      title: { en: "Ask about classes", ar: "اسأل عن الصفوف" },
      intro: { en: "Say what you'd like to learn. It goes to them as a WhatsApp message.", ar: "قل شو بدك تتعلّم. بتوصلهم كرسالة واتساب." },
      submit: { en: "Ask on WhatsApp", ar: "اسأل على واتساب" },
      fields: [
        { id: "subject", label: { en: "Subject", ar: "المادة" }, type: "text", placeholder: { en: "Maths, French, piano", ar: "رياضيات، فرنسي، بيانو" }, required: true },
        {
          id: "level",
          label: { en: "Who is it for?", ar: "لمين؟" },
          type: "select",
          options: [
            { en: "Child", ar: "ولد" },
            { en: "Teenager", ar: "مراهق" },
            { en: "University student", ar: "طالب جامعة" },
            { en: "Adult", ar: "شخص بالغ" },
          ],
        },
        {
          id: "format",
          label: { en: "Where", ar: "وين" },
          type: "select",
          options: [
            { en: "In person", ar: "حضوري" },
            { en: "Online", ar: "أونلاين" },
            { en: "Either", ar: "الاثنين" },
          ],
        },
      ],
    },
  },
];

export const OTHER: Kind = {
  id: "other",
  template: "general",
  cta: {
    whatsapp: { en: "Message on WhatsApp", ar: "راسلنا على واتساب" },
    call: { en: "Call", ar: "اتصل" },
    message: { en: "Hi {name}, I'd like to ask about ", ar: "مرحبا {name}، بدي اسأل عن " },
  },
  services: { en: "Services", ar: "الخدمات" },
  mentions: { en: "What clients mention", ar: "ماذا يذكر الزبائن" },
};

const BY_ID = new Map<KindId, Kind>([...KINDS, OTHER].map((k) => [k.id, k]));

/** "Hair salon" -> beauty. Unknown categories land on "other". */
export function kindFor(category?: string): Kind {
  if (!category) return OTHER;
  return KINDS.find((k) => k.match?.test(category)) ?? OTHER;
}

export function kindById(id?: KindId): Kind {
  return (id && BY_ID.get(id)) || OTHER;
}

/* ------------------------------------------------------------------ */
/* The same kind, with every word already in one language.             */
/* ------------------------------------------------------------------ */

export type LocalField = Omit<FormField, "label" | "options" | "placeholder"> & {
  label: string;
  options?: string[];
  placeholder?: string;
};

export type LocalKind = {
  id: KindId;
  template: TemplateId;
  cta: { whatsapp: string; call: string; message: string };
  services: string;
  mentions: string;
  form?: { title: string; intro: string; fields: LocalField[]; submit: string };
};

export function localizeKind(k: Kind, lang: Lang): LocalKind {
  return {
    id: k.id,
    template: k.template,
    cta: { whatsapp: k.cta.whatsapp[lang], call: k.cta.call[lang], message: k.cta.message[lang] },
    services: k.services[lang],
    mentions: k.mentions[lang],
    form: k.form && {
      title: k.form.title[lang],
      intro: k.form.intro[lang],
      submit: k.form.submit[lang],
      fields: k.form.fields.map((f) => ({
        ...f,
        label: f.label[lang],
        placeholder: f.placeholder?.[lang],
        options: f.options?.map((o) => o[lang]),
      })),
    },
  };
}
