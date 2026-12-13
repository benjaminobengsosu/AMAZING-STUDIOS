// Central place for all public website copy. Edit this file to update content.

export const siteConfig = {
  name: "Amazing Studios",
  email: "benjaminobengsosu@gmail.com",
  phoneDisplay: "055 714 1429",
  phoneHref: "+233557141429",
  location: "Ghana",
  availability: "Accepting new projects across Ghana",
  description:
    "Amazing Studios is a Ghanaian web design and software studio. We build affordable business websites, e-commerce stores, web applications, graphic design and video editing for SMEs, startups, schools and NGOs.",
};

export const navigation = [
  { label: "Services", href: "#services" },
  { label: "Who we build for", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

export const heroHighlights = [
  "Prices in Ghana cedis",
  "Written fixed-price scope",
  "You own your website",
];

export const stats = [
  {
    value: "29%",
    label: "of SMEs surveyed in Ghana own a business website",
    source: "CUTS International study, Ghana, 2021",
  },
  {
    value: "GH₵800",
    label: "starting price for a basic business website",
    source: "Published, fixed-price packages",
  },
  {
    value: "1 day",
    label: "typical reply time to a new enquiry",
    source: "Monday to Friday",
  },
];

export type Service = {
  title: string;
  description: string;
  href?: string;
};

export const services: Service[] = [
  {
    title: "Business websites",
    description:
      "Affordable, fast websites that explain what you do and turn visitors into customers, starting from GH₵800.",
  },
  {
    title: "E-commerce stores",
    description:
      "Online shops with product catalogues, mobile money friendly checkout and simple order management.",
  },
  {
    title: "Web applications",
    description:
      "Custom dashboards, booking tools and record-keeping systems from GH₵5,000 that replace manual work.",
  },
  {
    title: "Graphic design",
    description:
      "Birthday, event and professional designs delivered quickly, from GH₵80 to GH₵120 per design.",
  },
  {
    title: "Video editing",
    description:
      "Edited promotional videos, event highlights and social media content for your brand.",
  },
  {
    title: "AI and software subscriptions",
    description:
      "Affordable access to AI tools and premium software subscriptions for your business, school work or daily tasks.",
    href: "https://amazing-studios.samdigi.app",
  },
];

export const industries = [
  {
    category: "Retail and fashion",
    title: "Online shops and catalogues",
    description:
      "Show your products, reach more customers and take orders without paying marketplace commissions.",
  },
  {
    category: "Food services",
    title: "Restaurants, bakeries and caterers",
    description:
      "Live menus, catering enquiries and event bookings on a site that loads fast on any phone.",
  },
  {
    category: "Beauty and wellness",
    title: "Salons, spas and clinics",
    description:
      "Services, pricing and appointment requests presented in a clean, trustworthy design.",
  },
  {
    category: "Schools and institutions",
    title: "Schools, churches and NGOs",
    description:
      "Admissions, announcements, programmes and galleries for organisations that need to be seen.",
  },
  {
    category: "Professional services",
    title: "Firms, consultants and freelancers",
    description:
      "Credibility-first websites with clear services, proof of work and an obvious way to get in touch.",
  },
  {
    category: "Startups",
    title: "New products and campaigns",
    description:
      "Landing pages and web applications that help a young business test an idea and win first customers.",
  },
];

export const processSteps = [
  {
    title: "Discover",
    timeline: "Day 1 - 3",
    description:
      "We discuss your goals and customers, then send a written scope with a fixed price in cedis.",
  },
  {
    title: "Design",
    timeline: "Week 1",
    description:
      "You review the layout, pages and real copy early, before any heavy build work begins.",
  },
  {
    title: "Build",
    timeline: "Week 2 - 3",
    description:
      "We develop, test on real phones and computers, and secure the site and database properly.",
  },
  {
    title: "Launch",
    timeline: "Go-live",
    description:
      "We publish the site, connect your domain and hand over every account, file and login to you.",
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
    name: "Basic website",
    price: "GH₵800 - 1,200",
    unit: "one-time",
    subtitle: "For new businesses that need a professional first website.",
    features: [
      "Up to 4 pages, designed for you",
      "Mobile and desktop friendly",
      "Contact form with enquiry records",
      "Domain and hosting setup help",
    ],
    ctaLabel: "Start a basic website",
  },
  {
    name: "Business website",
    price: "GH₵1,500 - 2,500",
    unit: "one-time",
    subtitle: "Our most popular package for growing SMEs in Ghana.",
    badge: "MOST POPULAR",
    featured: true,
    features: [
      "Up to 10 pages with services and proof",
      "Enquiry dashboard for your team",
      "Search-ready structure and fast loading",
      "Security hardening and launch support",
    ],
    ctaLabel: "Choose a business website",
  },
  {
    name: "E-commerce store",
    price: "GH₵3,000 - 4,500",
    unit: "one-time",
    subtitle: "Sell products online with your own catalogue and checkout.",
    features: [
      "Product catalogue and categories",
      "Secure checkout and order tracking",
      "Order and inventory records",
      "Training handover for your staff",
    ],
    ctaLabel: "Start an online store",
  },
];

export const extraServices = [
  { name: "Custom web application", price: "From GH₵5,000" },
  { name: "Graphic design (birthday)", price: "GH₵80" },
  { name: "Graphic design (event)", price: "GH₵100" },
  { name: "Graphic design (professional)", price: "GH₵120" },
  { name: "AI and software subscriptions", price: "Affordable monthly plans" },
  { name: "Video editing", price: "Quoted per project" },
];

export const whyUs = [
  {
    title: "One convenient place",
    description:
      "Websites, graphic design, video editing, software and AI tools from one team, instead of chasing five different people.",
  },
  {
    title: "Built for real problems",
    description:
      "We build applications that solve real-life problems, from record keeping to customer management, not just brochures.",
  },
  {
    title: "Clear pricing in cedis",
    description:
      "Published starting prices and a fixed written quote before work begins, so there are no surprise costs.",
  },
  {
    title: "You own everything",
    description:
      "Your domain, source code and accounts stay registered in your name. No lock-in, ever.",
  },
];

// ---------------------------------------------------------------------------
// Two-column solution blocks (mirrors the reference studio layout: a device
// mockup above body copy that emphasises key phrases).
// ---------------------------------------------------------------------------
export type Solution = {
  kicker: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  url: string;
  variant: "restaurant" | "store" | "clinic";
};

export const solutions: Solution[] = [
  {
    kicker: "Web design and development",
    title: "Professional websites in Ghana",
    body: "Stay ahead of your competitors with a **professional website in Ghana** tailored to your brand and goals. We build **mobile-friendly, fast and search-ready** sites for **startups, SMEs, NGOs and professionals** that turn visitors into paying customers.",
    cta: "Get a free quote",
    href: "#contact",
    url: "joykitchen.com.gh",
    variant: "restaurant",
  },
  {
    kicker: "E-commerce and software",
    title: "Online stores and custom apps",
    body: "Ready to launch or grow your **online store in Ghana**? We build **product catalogues, secure checkout and order records**, plus **custom web applications** for booking, record keeping and customer management.",
    cta: "See pricing",
    href: "#pricing",
    url: "amafashion.com.gh",
    variant: "store",
  },
];

// ---------------------------------------------------------------------------
// Portfolio showcase. Each item is a real rendered mockup, not stock imagery.
// ---------------------------------------------------------------------------
export type Build = {
  sector: string;
  name: string;
  description: string;
  url: string;
  variant: "restaurant" | "store" | "clinic";
};

export const builds: Build[] = [
  {
    sector: "Hospitality",
    name: "Joy Kitchen",
    description:
      "Restaurant site with a live menu, table booking and catering enquiries.",
    url: "joykitchen.com.gh",
    variant: "restaurant",
  },
  {
    sector: "Retail",
    name: "Ama Fashion",
    description:
      "Online store with a product catalogue, mobile checkout and order tracking.",
    url: "amafashion.com.gh",
    variant: "store",
  },
  {
    sector: "Healthcare",
    name: "City Clinic",
    description:
      "Clinic website with services, practitioner profiles and appointment requests.",
    url: "cityclinic.com.gh",
    variant: "clinic",
  },
];

// ---------------------------------------------------------------------------
// Footer structure.
// ---------------------------------------------------------------------------
export const footerAbout =
  "Amazing Studios is a **web design and software studio in Ghana**. We build websites, web applications, graphic design and video editing for businesses that want to be taken seriously online.";

export const footerAddress = "Ghana";
export const footerResponse = "Replies within one business day";

export const footerColumns: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Services",
    links: [
      { label: "Business websites", href: "#services" },
      { label: "E-commerce stores", href: "#services" },
      { label: "Web applications", href: "#services" },
      { label: "Graphic design", href: "#services" },
      { label: "Video editing", href: "#services" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "#work" },
      { label: "Our process", href: "#process" },
      { label: "Plans and pricing", href: "#pricing" },
      { label: "Recent builds", href: "#builds" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    heading: "Information",
    links: [
      { label: "Request a quote", href: "#contact" },
      { label: "Phone and WhatsApp", href: "tel:+233557141429" },
      { label: "Email the studio", href: "mailto:benjaminobengsosu@gmail.com" },
      { label: "Client login", href: "/admin" },
    ],
  },
];
