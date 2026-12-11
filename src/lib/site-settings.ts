/**
 * Website content the admin can edit from /admin/settings.
 *
 * This module is deliberately free of database and server-only imports so it
 * can be shared safely with the client-side settings form. Database access
 * lives in src/lib/settings.ts.
 */

export const settingDefaults = {
  availability: "Accepting new projects across Ghana",
  address: "Ghana",
  responseTime: "Within one business day",
  email: "benjaminobengsosu@gmail.com",
  phoneDisplay: "055 714 1429",
  phoneHref: "+233557141429",
  whatsappNumber: "233557141429",
  heroLine1: "Websites that win clients.",
  heroLine2: "Built from scratch.",
  heroBody:
    "Amazing Studios builds **affordable websites, e-commerce stores and web applications** for **SMEs, startups, schools and NGOs** across Ghana. Every project is priced in cedis and handed over in full.",
  footerAbout:
    "Amazing Studios is a **web design and software studio in Ghana**. We build websites, web applications, graphic design and video editing for businesses that want to be taken seriously online.",
  paymentHeading: "Payment Methods",
  paymentTitle: "Pay easily with Mobile Money",
  paymentIntro:
    "We accept Mobile Money payments. Send payment to any of the numbers below and share your receipt on WhatsApp so we can start your project immediately.",
  paymentProvider1: "Telecel Cash",
  paymentNumber1: "+233 20 502 1436",
  paymentProvider2: "MTN Mobile Money",
  paymentNumber2: "+233 55 714 1429",
  paymentNote: "",
} as const;

export type SettingKey = keyof typeof settingDefaults;
export type SiteContent = Record<SettingKey, string>;

export const SETTING_KEYS = Object.keys(settingDefaults) as SettingKey[];

/** Human labels used by the admin settings form. */
export const settingGroups: {
  heading: string;
  fields: { key: SettingKey; label: string; hint: string }[];
}[] = [
  {
    heading: "Contact details",
    fields: [
      { key: "email", label: "Email address", hint: "Shown in the top bar, contact section and footer." },
      { key: "phoneDisplay", label: "Phone (displayed)", hint: "How the number appears on the site." },
      { key: "phoneHref", label: "Phone (dial link)", hint: "International format, e.g. +233557141429." },
      { key: "whatsappNumber", label: "WhatsApp number", hint: "Digits only with country code, e.g. 233557141429." },
      { key: "availability", label: "Availability line", hint: "Short line in the top bar." },
      { key: "address", label: "Address", hint: "City or country shown in the footer." },
      { key: "responseTime", label: "Response time", hint: "Shown under contact details." },
    ],
  },
  {
    heading: "Homepage headline",
    fields: [
      { key: "heroLine1", label: "Headline line 1", hint: "First line of the main headline." },
      { key: "heroLine2", label: "Headline line 2", hint: "Second line, shown in accent colour." },
      { key: "heroBody", label: "Intro paragraph", hint: "Wrap key phrases in **double asterisks** to bold them." },
    ],
  },
  {
    heading: "Footer",
    fields: [{ key: "footerAbout", label: "About paragraph", hint: "Supports **bold** key phrases." }],
  },
  {
    heading: "Payment methods",
    fields: [
      { key: "paymentHeading", label: "Section label", hint: "Small label above the heading." },
      { key: "paymentTitle", label: "Section heading", hint: "Main payment heading." },
      { key: "paymentIntro", label: "Intro paragraph", hint: "Instructions shown above the numbers." },
      { key: "paymentProvider1", label: "Provider 1", hint: "e.g. Telecel Cash, MTN MoMo, AirtelTigo." },
      { key: "paymentNumber1", label: "Number 1", hint: "First number customers send money to." },
      { key: "paymentProvider2", label: "Provider 2", hint: "Leave blank to hide the second method." },
      { key: "paymentNumber2", label: "Number 2", hint: "Second Mobile Money number." },
      { key: "paymentNote", label: "Extra note (optional)", hint: "Leave blank to hide." },
    ],
  },
];

export type PortfolioVariant = "restaurant" | "store" | "clinic";

export const PORTFOLIO_VARIANTS: PortfolioVariant[] = [
  "restaurant",
  "store",
  "clinic",
];

/** Coerces a stored value to a known layout so the page can never crash. */
export function safeVariant(value: string): PortfolioVariant {
  return (PORTFOLIO_VARIANTS as string[]).includes(value)
    ? (value as PortfolioVariant)
    : "restaurant";
}
