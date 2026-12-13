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
    "Amazing Studios builds websites, online shops and web applications for SMEs, schools and NGOs across Ghana. Every project is priced in cedis and handed over in full.",
  footerAbout:
    "Amazing Studios is a web design and software studio in Ghana. We build websites, web applications, graphic design and video editing for businesses that want to be taken seriously online.",
  paymentHeading: "Payment Methods",
  paymentTitle: "Pay easily with Mobile Money",
  paymentIntro:
    "We accept Mobile Money payments. Send payment to any of the numbers below and share your receipt on WhatsApp so we can start your project immediately.",
  paymentProvider1: "Telecel Cash",
  paymentNumber1: "+233 20 502 1436",
  paymentProvider2: "MTN Mobile Money",
  paymentNumber2: "+233 55 714 1429",
  paymentNote: "",
  // Theme. Applied as CSS variables so the whole site restyles at once.
  themeAccent: "#1e88e5",
  themeAccentDark: "#1976d2",
  themeBackground: "#f7f9fc",
  themeSurface: "#ffffff",
  themeText: "#222222",
  themeMuted: "#555555",
  themeBorder: "#e3e8f0",
  themeDark: "#0f172a",
  // Images. Empty means "use the built-in file in public/images".
  imageHero: "",
  imageStudio1: "",
  imageStudio2: "",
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
      { key: "heroBody", label: "Intro paragraph", hint: "Wrap key phrases in double asterisks to bold them." },
    ],
  },
  {
    heading: "Footer",
    fields: [{ key: "footerAbout", label: "About paragraph", hint: "Supports bold key phrases." }],
  },
  {
    heading: "Theme colours",
    fields: [
      { key: "themeAccent", label: "Accent", hint: "Headings, buttons and links. Hex, e.g. #1e88e5." },
      { key: "themeAccentDark", label: "Accent hover", hint: "Darker accent used on hover." },
      { key: "themeBackground", label: "Page background", hint: "The main page colour." },
      { key: "themeSurface", label: "Card surface", hint: "Background of cards and panels." },
      { key: "themeText", label: "Body text", hint: "Main text colour." },
      { key: "themeMuted", label: "Muted text", hint: "Secondary and caption text." },
      { key: "themeBorder", label: "Borders", hint: "Card and section borders." },
      { key: "themeDark", label: "Dark band", hint: "Background of the dark section and footer." },
    ],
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

/** Image slots the admin can replace. Empty value -> built-in fallback file. */
export const IMAGE_SLOTS: { key: SettingKey; label: string; fallback: string }[] = [
  { key: "imageHero", label: "Hero photograph", fallback: "/images/hero-team.jpg" },
  { key: "imageStudio1", label: "Studio photograph 1", fallback: "/images/workspace.jpg" },
  { key: "imageStudio2", label: "Studio photograph 2", fallback: "/images/code.jpg" },
];

export function isImageKey(key: string): boolean {
  return key.startsWith("image");
}

export function isThemeKey(key: string): boolean {
  return key.startsWith("theme");
}

export const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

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
