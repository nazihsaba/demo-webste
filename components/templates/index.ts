import { AutoTemplate } from "./auto";
import { BeautyTemplate } from "./beauty";
import { ClinicTemplate } from "./clinic";
import { CoffeeShopTemplate } from "./coffee-shop";
import { EducationTemplate } from "./education";
import { EventsTemplate } from "./events";
import { FitnessTemplate } from "./fitness";
import { GeneralTemplate } from "./general";
import { HomeTemplate } from "./home";
import { PetTemplate } from "./pet";
import { RepairTemplate } from "./repair";
import { RestaurantTemplate } from "./restaurant";
import type { Lang } from "@/lib/i18n";
import type { Business, TemplateId } from "@/lib/types";

/**
 * Template id -> component. A new look is one new file plus one line here.
 */
export const templates: Record<TemplateId, (props: { b: Business; lang?: Lang }) => React.ReactNode> = {
  beauty: BeautyTemplate,
  auto: AutoTemplate,
  home: HomeTemplate,
  clinic: ClinicTemplate,
  restaurant: RestaurantTemplate,
  "coffee-shop": CoffeeShopTemplate,
  fitness: FitnessTemplate,
  pet: PetTemplate,
  events: EventsTemplate,
  education: EducationTemplate,
  repair: RepairTemplate,
  general: GeneralTemplate,
};

/** Phone browser bar colour, so the page reads like an app, not a web page. */
export const themeColors: Record<TemplateId, string> = {
  beauty: "#f5f2f4",
  auto: "#1c242d",
  home: "#12233f",
  clinic: "#ffffff",
  restaurant: "#111814",
  "coffee-shop": "#f2f3ef",
  fitness: "#0f1012",
  pet: "#faf5ec",
  events: "#eceee7",
  education: "#f3f5f7",
  repair: "#ffffff",
  general: "#f7f7f4",
};

/**
 * What each template is, for the admin page. Row numbers and references
 * are from the vRB sheet ("Category Templates").
 */
export const TEMPLATE_INFO: Record<TemplateId, { name: string; row?: number; reference?: string; for: string }> = {
  beauty: { name: "Beauty salons & barbers", row: 1, reference: "Fresha", for: "Hair, nails, barbers, spas" },
  auto: { name: "Automotive", row: 2, for: "Garages, mechanics, tyres, car wash" },
  home: { name: "Home maintenance", row: 3, for: "Plumbers, electricians, AC, handymen" },
  clinic: { name: "Dentists & clinics", row: 4, for: "Dentists, doctors, clinics, labs" },
  restaurant: { name: "Restaurants", row: 5, reference: "TheFork", for: "Restaurants, grills, sushi, pizza" },
  "coffee-shop": { name: "Cafés", row: 5, reference: "TheFork", for: "Cafés, juice, bakeries, desserts" },
  fitness: { name: "Fitness & Pilates", row: 6, reference: "ClassPass", for: "Gyms, Pilates, yoga, boxing" },
  pet: { name: "Pet services", row: 7, for: "Vets, groomers, pet hotels" },
  events: { name: "Weddings & events", row: 8, reference: "The Knot", for: "Planners, venues, photographers" },
  education: { name: "Education", row: 9, reference: "Superprof", for: "Tutors, schools, courses" },
  repair: { name: "Electronics & repairs", row: 10, for: "Phones, laptops, appliances" },
  general: { name: "General", for: "Anything that matches no category" },
};
