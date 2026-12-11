import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { siteConfig } from "@/lib/site";

/**
 * Registry of every website field the admin can edit from the dashboard.
 * The public site reads these values from the database and falls back to the
 * defaults below when a value has not been saved yet.
 */

export type SettingField = {
  key: string;
  label: string;
  group: string;
  type: "text" | "textarea";
  hint?: string;
  maxLength: number;
};

export const SETTING_FIELDS: SettingField[] = [
  // General
  { key: "site_name", label: "Business name", group: "General", type: "text", maxLength: 80 },
  { key: "email", label: "Contact email", group: "General", type: "text", maxLength: 120 },
  { key: "phone_display", label: "Phone number (display)", group: "General", type: "text", maxLength: 40 },
  { key: "phone_href", label: "Phone link (tel:)", group: "General", type: "text", maxLength: 40, hint: "Example: tel:+233557141429" },
  { key: "whatsapp", label: "WhatsApp number", group: "General", type: "text", maxLength: 40, hint: "Example: https://wa.me/233557141429" },
  { key: "availability", label: "Availability text (top bar)", group: "General", type: "text", maxLength: 120 },

  // Homepage
  { key: "hero_headline", label: "Hero headline", group: "Homepage", type: "text", maxLength: 120 },
  { key: "hero_subtext", label: "Hero subtext", group: "Homepage", type: "textarea", maxLength: 400 },
  { key: "about_text", label: "About section text", group: "Homepage", type: "textarea", maxLength: 1200 },
  { key: "address", label: "Address (footer)", group: "Homepage", type: "text", maxLength: 160 },

  // Pricing plan 1
  { key: "plan_1_name", label: "Plan 1 name", group: "Pricing", type: "text", maxLength: 60 },
  { key: "plan_1_price", label: "Plan 1 price", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_1_unit", label: "Plan 1 price note", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_1_features", label: "Plan 1 features (one per line)", group: "Pricing", type: "textarea", maxLength: 800 },

  // Pricing plan 2
  { key: "plan_2_name", label: "Plan 2 name", group: "Pricing", type: "text", maxLength: 60 },
  { key: "plan_2_price", label: "Plan 2 price", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_2_unit", label: "Plan 2 price note", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_2_features", label: "Plan 2 features (one per line)", group: "Pricing", type: "textarea", maxLength: 800 },

  // Pricing plan 3
  { key: "plan_3_name", label: "Plan 3 name", group: "Pricing", type: "text", maxLength: 60 },
  { key: "plan_3_price", label: "Plan 3 price", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_3_unit", label: "Plan 3 price note", group: "Pricing", type: "text", maxLength: 40 },
  { key: "plan_3_features", label: "Plan 3 features (one per line)", group: "Pricing", type: "textarea", maxLength: 800 },

  // Payment methods
  { key: "momo_note", label: "Payment note", group: "Payment Methods", type: "textarea", maxLength: 400 },
  {
    key: "momo_methods",
    label: "Mobile money methods (one per line)",
    group: "Payment Methods",
    type: "textarea",
    maxLength: 600,
    hint: "Format per line: Telecel Cash - +233 20 502 1436",
  },
];

const ALLOWED_KEYS = new Set(SETTING_FIELDS.map((f) => f.key));

export function isAllowedSettingKey(key: string): boolean {
  return ALLOWED_KEYS.has(key);
}

export const DEFAULT_SETTINGS: Record<string, string> = {
  site_name: siteConfig.name,
  email: siteConfig.email,
  phone_display: siteConfig.phoneDisplay,
  phone_href: siteConfig.phoneHref,
  whatsapp: siteConfig.whatsappHref,
  availability: siteConfig.availability,
  hero_headline: "Web Design Company You Can Trust",
  hero_subtext:
    "We build fast, secure websites, web and mobile applications, graphic design and software subscriptions that help Ghanaian businesses attract more customers.",
  about_text:
    "Stay ahead of your competitors with professional website design in Ghana tailored to your brand and business goals. We specialize in building visually stunning, user-friendly, and SEO-optimized websites that convert visitors into loyal customers.",
  address: "Ghana — Accra, Kumasi, Tema",
  plan_1_name: "Basic Website",
  plan_1_price: "GH₵800",
  plan_1_unit: "to GH₵1,200",
  plan_1_features:
    "Up to 5 page design\nFree domain name guidance (.com, .org, .net)\nBasic search engine optimization\nSocial media integration\nContact form and WhatsApp button",
  plan_2_name: "Business Website",
  plan_2_price: "GH₵1,500",
  plan_2_unit: "to GH₵2,500",
  plan_2_features:
    "Up to 10 pages\nFree domain name (.com, .org, .net)\nIntermediate search engine optimization\nSocial media integration\nBooking and enquiry system\n30 days free support",
  plan_3_name: "E-commerce Website",
  plan_3_price: "GH₵3,000",
  plan_3_unit: "to GH₵4,500",
  plan_3_features:
    "Product catalogue with categories\nMobile money checkout integration\nOrder and inventory management\nAdvanced search engine optimization\nStaff training and handover",
  momo_note:
    "We accept Mobile Money payments. Send payment to any of the numbers below and share your receipt on WhatsApp so we can start your project immediately.",
  momo_methods: "Telecel Cash - +233 20 502 1436\nMTN Mobile Money - +233 55 714 1429",
};

/**
 * Reads all saved settings and merges them over the defaults.
 * Never throws: on any database problem the defaults are returned so the
 * public site keeps working.
 */
export async function getSettings(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(siteSettings);
    const merged = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      if (ALLOWED_KEYS.has(row.key) && row.value.trim() !== "") {
        merged[row.key] = row.value;
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export type PricingPlanView = {
  name: string;
  price: string;
  unit: string;
  features: string[];
  featured: boolean;
};

export function buildPricingPlans(
  settings: Record<string, string>,
): PricingPlanView[] {
  return [1, 2, 3].map((n) => ({
    name: settings[`plan_${n}_name`] ?? "",
    price: settings[`plan_${n}_price`] ?? "",
    unit: settings[`plan_${n}_unit`] ?? "",
    features: (settings[`plan_${n}_features`] ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    featured: n === 2,
  }));
}

export type MomoMethod = { name: string; number: string };

export function parseMomoMethods(settings: Record<string, string>): MomoMethod[] {
  return (settings.momo_methods ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf("-");
      if (separatorIndex === -1) {
        return { name: "Mobile Money", number: line };
      }
      return {
        name: line.slice(0, separatorIndex).trim(),
        number: line.slice(separatorIndex + 1).trim(),
      };
    });
}
