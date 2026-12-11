// Central place for all public website copy. Edit this file to update content.

export const siteConfig = {
  name: "Amazing Studios",
  founder: "Obeng Benjamin",
  email: "benjaminobengsosu@gmail.com",
  phoneDisplay: "055 714 1429",
  phoneHref: "tel:+233557141429",
  whatsappHref: "https://wa.me/233557141429",
  location: "Ghana",
  availability: "Now accepting new client projects",
  description:
    "Amazing Studios is a Ghana-based web design and development studio. We build affordable, fast and secure websites, web and mobile applications, graphic design and software subscriptions for businesses, schools and organisations.",
};

export const navigation = [
  { label: "Services", href: "#services" },
  { label: "Who We Serve", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

export const heroHighlights = [
  "Prices in Ghana cedis",
  "Direct access to the founder",
  "You own your site, code and domain",
];

export const opportunity = {
  stat: "29%",
  statLabel: "of SMEs surveyed in Ghana own and use a business website",
  source: "CUTS International study, Ghana, 2021",
  headline: "Most Ghanaian businesses are still invisible online.",
  body: "Many small businesses, schools and organisations still handle record keeping, customer management and daily operations manually because they have no website or suitable software. Amazing Studios exists to close that gap with affordable websites, applications and digital tools built for how Ghanaian businesses actually work.",
};

export const services = [
  {
    title: "Business websites",
    description:
      "Clear, fast websites that explain what you do and guide visitors directly to call, book or enquire.",
  },
  {
    title: "E-commerce stores",
    description:
      "Online shops with structured product catalogues, secure checkout and straightforward order workflows.",
  },
  {
    title: "Web & mobile applications",
    description:
      "Custom dashboards, client portals, booking tools and Android apps engineered around your daily operations.",
  },
  {
    title: "Graphic design",
    description:
      "Birthday and event flyers, business branding and professional designs from GH₵80, delivered ready to print or post.",
  },
  {
    title: "Video editing",
    description:
      "Short-form promos, adverts and social media edits that make your products look their best.",
  },
  {
    title: "AI & software subscriptions",
    description:
      "Affordable access to AI tools and premium software subscriptions for businesses, students and professionals.",
  },
];

export const industries = [
  {
    category: "Retail & fashion",
    title: "Shops and boutiques",
    description:
      "Product catalogues, WhatsApp ordering and online checkout for clothing, beauty and general retail brands.",
  },
  {
    category: "Food & hospitality",
    title: "Restaurants, chop bars and hotels",
    description:
      "Menus, table reservations and event enquiries in one fast, mobile-first website.",
  },
  {
    category: "Beauty & personal care",
    title: "Salons and barbering shops",
    description:
      "Service menus, gallery showcases and appointment booking that fills your diary.",
  },
  {
    category: "Schools & churches",
    title: "Institutions and congregations",
    description:
      "Admissions pages, event calendars, sermon archives and member directories for schools, churches and NGOs.",
  },
  {
    category: "Startups & freelancers",
    title: "Founders and professionals",
    description:
      "Portfolio sites, landing pages and AI tool subscriptions that help you win clients and work smarter.",
  },
  {
    category: "Corporate & NGOs",
    title: "Organisations and institutions",
    description:
      "Credible corporate websites and management software for record keeping, customers and operations.",
  },
];

export const processSteps = [
  {
    title: "Discover",
    timeline: "Day 1 - 2",
    description:
      "We learn your goals, customers and budget, then agree on a fixed written quote in cedis.",
  },
  {
    title: "Design",
    timeline: "Week 1",
    description:
      "You review the layout, colours and real content before development starts, so changes stay cheap.",
  },
  {
    title: "Build",
    timeline: "Weeks 2 - 4",
    description:
      "We build on a modern stack, harden security and database access, and test on real phones and laptops.",
  },
  {
    title: "Launch & support",
    timeline: "Go-live",
    description:
      "We handle hosting, domain, HTTPS and search setup, hand over your accounts, and stay on for support.",
  },
];

export type PricingPlan = {
  name: string;
  price: string;
  unit: string;
  subtitle: string;
  badge?: string;
  featured?: boolean;
  features: string[];
  ctaLabel: string;
};

export const pricingPlans: PricingPlan[] = [
  {
    name: "Basic Website",
    price: "GH₵800",
    unit: "to GH₵1,200",
    subtitle: "For new businesses that need a credible online presence fast.",
    features: [
      "Up to 5 page design",
      "Free domain name guidance (.com, .org, .net)",
      "Basic search engine optimization",
      "Social media integration",
      "Contact form and WhatsApp button",
    ],
    ctaLabel: "Start a basic website",
  },
  {
    name: "Business Website",
    price: "GH₵1,500",
    unit: "to GH₵2,500",
    subtitle: "Everything an established company needs to win clients online.",
    badge: "MOST POPULAR",
    featured: true,
    features: [
      "Up to 10 pages",
      "Free domain name (.com, .org, .net)",
      "Intermediate search engine optimization",
      "Social media integration",
      "Booking and enquiry system",
      "30 days free support",
    ],
    ctaLabel: "Choose business website",
  },
  {
    name: "E-commerce Website",
    price: "GH₵3,000",
    unit: "to GH₵4,500",
    subtitle: "Sell products online with secure checkout and order management.",
    features: [
      "Product catalogue with categories",
      "Mobile money checkout integration",
      "Order and inventory management",
      "Advanced search engine optimization",
      "Staff training and handover",
    ],
    ctaLabel: "Start an online store",
  },
];

export const extraPricing = [
  {
    label: "Custom web & mobile applications",
    price: "From GH₵5,000",
  },
  {
    label: "Graphic design (birthday & events)",
    price: "From GH₵80",
  },
  {
    label: "Professional graphic design",
    price: "From GH₵120",
  },
  {
    label: "AI & software subscriptions",
    price: "Monthly plans available",
  },
];

export const whyUs = [
  {
    title: "Built for Ghanaian businesses",
    description:
      "Prices in cedis, mobile money checkout, WhatsApp-first communication and designs that work on the phones your customers actually use.",
  },
  {
    title: "One point of contact",
    description:
      "You work directly with founder Obeng Benjamin from first call to launch, with no middlemen or account handoffs.",
  },
  {
    title: "Fixed written quote",
    description:
      "Scope, timeline and price are agreed in writing before work begins, so there are never surprise invoices.",
  },
  {
    title: "You own everything",
    description:
      "Your domain, hosting, code and content stay registered in your name. No lock-in, ever.",
  },
];

export const founder = {
  name: "Obeng Benjamin",
  role: "Founder and lead developer",
  quote:
    "I started Amazing Studios because too many good Ghanaian businesses are invisible online. My goal is simple: give every business, school and organisation a website and software that actually helps them grow.",
};
