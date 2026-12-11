import Image from "next/image";
import { asc } from "drizzle-orm";
import { ContactForm } from "@/components/contact-form";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/db";
import { portfolioProjects, services as servicesTable } from "@/db/schema";
import {
  buildPricingPlans,
  getSettings,
  parseMomoMethods,
} from "@/lib/settings";
import {
  founder,
  heroHighlights,
  industries,
  navigation,
  opportunity,
  processSteps,
  services as defaultServices,
  siteConfig,
  whyUs,
} from "@/lib/site";

const container = "mx-auto w-full max-w-7xl px-5";
const sectionPad = "py-16 sm:py-20";
const eyebrow =
  "font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#1e88e5]";
const heading =
  "mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-[#222222] sm:text-4xl";
const blueButton =
  "inline-flex items-center justify-center rounded-full bg-[#1e88e5] px-8 py-3.5 font-display text-sm font-semibold uppercase tracking-wide text-white shadow-sm transition hover:bg-[#1565c0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e88e5] focus-visible:ring-offset-2";
const outlineButton =
  "inline-flex items-center justify-center rounded-full border-2 border-white px-8 py-3.5 font-display text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-white hover:text-[#1e88e5] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2";

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 8.5L6.5 12L13 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.13-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const year = new Date().getFullYear();

  // Editable content: database values win, code defaults are the fallback.
  const settings = await getSettings();
  const pricingPlans = buildPricingPlans(settings);
  const momoMethods = parseMomoMethods(settings);

  let services = defaultServices;
  let portfolio: {
    id: number;
    title: string;
    category: string;
    description: string;
    imageUrl: string | null;
    link: string | null;
  }[] = [];

  try {
    const [serviceRows, portfolioRows] = await Promise.all([
      db
        .select()
        .from(servicesTable)
        .orderBy(asc(servicesTable.sortOrder), asc(servicesTable.id)),
      db
        .select()
        .from(portfolioProjects)
        .orderBy(asc(portfolioProjects.sortOrder), asc(portfolioProjects.id)),
    ]);
    if (serviceRows.length > 0) {
      services = serviceRows.map((row) => ({
        title: row.title,
        description: row.description,
      }));
    }
    portfolio = portfolioRows;
  } catch {
    // Keep code defaults if the database is unavailable.
  }

  const email = settings.email;
  const phoneDisplay = settings.phone_display;
  const phoneHref = settings.phone_href;
  const whatsappHref = settings.whatsapp;

  return (
    <div className="min-h-screen bg-white text-[#333333]">
      <SiteHeader email={email} phoneDisplay={phoneDisplay} phoneHref={phoneHref} />

      <main id="top">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <Image
            src="/images/hero-accra.jpg"
            alt="Black Star Square in Accra, Ghana at dusk"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d2b4d]/85 via-[#0d2b4d]/60 to-[#0d2b4d]/30" />
          <div className="relative">
            <div className={`${container} py-24 sm:py-32`}>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
                Web Design &amp; Software Studio &middot; Ghana
              </p>
              <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {settings.hero_headline}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
                {settings.hero_subtext}
              </p>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a href="#contact" className={blueButton}>
                  Request Free Quote
                </a>
                <a href="#pricing" className={outlineButton}>
                  View Plans &amp; Pricing
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-white/85">
                {heroHighlights.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-[#7ed492]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Opportunity stat band */}
        <section className="border-b border-[#eeeeee] bg-[#f7f9fc]">
          <div className={`${container} grid items-center gap-8 py-12 lg:grid-cols-12`}>
            <div className="lg:col-span-3">
              <p className="font-display text-6xl font-extrabold tracking-tight text-[#1e88e5]">
                {opportunity.stat}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                {opportunity.statLabel}
              </p>
              <p className="mt-1 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#888888]">
                {opportunity.source}
              </p>
            </div>
            <div className="lg:col-span-8 lg:col-start-5">
              <h2 className="font-display text-2xl font-bold leading-tight text-[#222222] sm:text-3xl">
                {opportunity.headline}
              </h2>
              <p className="mt-3 leading-relaxed text-[#555555]">{opportunity.body}</p>
            </div>
          </div>
        </section>

        {/* About / Web Design & Development */}
        <section id="about" className={`${sectionPad} scroll-mt-28`}>
          <div className={`${container} grid items-center gap-12 lg:grid-cols-2`}>
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
                WEB DESIGN <span className="font-medium text-[#555555]">&amp; DEVELOPMENT</span>
              </h2>
              <p className="mt-6 leading-relaxed text-[#555555]">{settings.about_text}</p>
              <p className="mt-4 leading-relaxed text-[#555555]">
                Our team of experienced{" "}
                <span className="font-semibold text-[#222222]">website designers in Ghana</span>{" "}
                creates websites that not only look great, but also perform
                flawlessly. With responsive website design, your site delivers a
                seamless experience across desktop, tablet, and mobile.
              </p>
              <p className="mt-4 leading-relaxed text-[#555555]">
                Whether you are a{" "}
                <span className="font-semibold text-[#222222]">startup, SME, NGO, or professional</span>,
                our goal is to help your brand shine online with a fast, secure,
                and mobile-friendly website that ranks high on Google.
              </p>
              <a href="#contact" className={`${blueButton} mt-8`}>
                Get a Free Quote
              </a>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)]">
              <Image
                src="/images/code.jpg"
                alt="Clean website source code on a studio monitor"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className={`${sectionPad} scroll-mt-28 bg-[#f7f9fc]`}>
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrow}>Web Solutions</p>
              <h2 className={heading}>Everything you need online, engineered cleanly.</h2>
              <p className="mt-4 text-lg leading-relaxed text-[#555555]">
                From a sharp company website to a custom application or a
                birthday flyer, we choose the right tool for your business
                problem.
              </p>
            </div>

            <div className="mt-14 grid gap-10 lg:grid-cols-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-[0_16px_40px_-16px_rgba(0,0,0,0.2)]">
                <Image
                  src="/images/hero-team.jpg"
                  alt="Designers and developers collaborating on a website project"
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#222222]">
                  Business Websites &amp; E-commerce Stores
                </h3>
                <p className="mt-4 leading-relaxed text-[#555555]">
                  Get a <span className="font-semibold text-[#222222]">professional website in Ghana</span>{" "}
                  that is built to stand out. Our website design packages are
                  perfect for small businesses, startups, professionals, and NGOs
                  looking for an affordable yet high-quality online presence.
                </p>
                <p className="mt-4 leading-relaxed text-[#555555]">
                  Ready to launch or grow your{" "}
                  <span className="font-semibold text-[#222222]">online store in Ghana</span>?
                  Our ecommerce design services are tailored to help you sell
                  more, scale faster, and stand out in today&apos;s digital
                  marketplace — with mobile money checkout built in.
                </p>
                <a href="#pricing" className={`${blueButton} mt-7`}>
                  See Website Packages
                </a>
              </div>

              <div className="order-2 lg:order-1">
                <h3 className="font-display text-2xl font-bold text-[#222222]">
                  Web &amp; Mobile Applications
                </h3>
                <p className="mt-4 leading-relaxed text-[#555555]">
                  Custom dashboards, client portals, booking tools and Android
                  apps engineered around how your team actually works — record
                  keeping, customer management and daily operations, finally
                  digitised.
                </p>
                <p className="mt-4 leading-relaxed text-[#555555]">
                  As a trusted{" "}
                  <span className="font-semibold text-[#222222]">web design company in Ghana</span>,
                  we deliver mobile-friendly, SEO-optimized websites that are
                  fast, secure, and tailored to your goals. Whether you need a{" "}
                  <span className="font-semibold text-[#222222]">business profile, blog, or company portfolio site</span>,
                  we create stunning, easy-to-navigate websites that convert
                  visitors into customers.
                </p>
                <a href="#contact" className={`${blueButton} mt-7`}>
                  Request a Quote
                </a>
              </div>
              <div className="relative order-1 aspect-[16/10] overflow-hidden rounded-xl shadow-[0_16px_40px_-16px_rgba(0,0,0,0.2)] lg:order-2">
                <Image
                  src="/images/workspace.jpg"
                  alt="Dual-monitor development workspace"
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(3).map((service, index) => (
                <article
                  key={service.title}
                  className="rounded-xl border border-[#e8e8e8] bg-white p-7 transition hover:shadow-[0_12px_30px_-14px_rgba(0,0,0,0.15)]"
                >
                  <span className="inline-flex rounded-full bg-[#e3f0fc] px-3 py-1 font-display text-xs font-bold text-[#1e88e5]">
                    {String(index + 4).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#222222]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 leading-relaxed text-[#555555]">
                    {service.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio */}
        {portfolio.length > 0 && (
          <section id="portfolio" className={`${sectionPad} scroll-mt-28`}>
            <div className={container}>
              <div className="mx-auto max-w-2xl text-center">
                <p className={eyebrow}>Portfolio</p>
                <h2 className={heading}>Recent work we are proud of.</h2>
                <p className="mt-4 text-lg leading-relaxed text-[#555555]">
                  A selection of websites and applications built for Ghanaian
                  businesses and institutions.
                </p>
              </div>

              <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {portfolio.map((project) => {
                  const card = (
                    <>
                      {project.imageUrl && (
                        <div className="relative aspect-[16/10] overflow-hidden rounded-t-xl bg-[#f0f0f0]">
                          <Image
                            src={project.imageUrl}
                            alt={project.title}
                            fill
                            sizes="(min-width: 1024px) 380px, 100vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6">
                        <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#1e88e5]">
                          {project.category}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-bold text-[#222222]">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 leading-relaxed text-[#555555]">
                          {project.description}
                        </p>
                        {project.link && (
                          <span className="mt-4 inline-block font-display text-sm font-semibold text-[#1e88e5]">
                            View project
                          </span>
                        )}
                      </div>
                    </>
                  );

                  return project.link ? (
                    <a
                      key={project.id}
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overflow-hidden rounded-xl border border-[#e8e8e8] bg-white transition hover:shadow-[0_16px_36px_-16px_rgba(0,0,0,0.18)]"
                    >
                      {card}
                    </a>
                  ) : (
                    <article
                      key={project.id}
                      className="overflow-hidden rounded-xl border border-[#e8e8e8] bg-white"
                    >
                      {card}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Who we serve */}
        <section id="work" className={`${sectionPad} scroll-mt-28 bg-[#f7f9fc]`}>
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrow}>Who We Serve</p>
              <h2 className={heading}>Built for Ghanaian businesses and institutions.</h2>
              <p className="mt-4 text-lg leading-relaxed text-[#555555]">
                Every industry earns trust differently. We structure content,
                booking flows and checkouts around what your customers look for
                first.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {industries.map((item) => (
                <article
                  key={item.title}
                  className="rounded-xl border border-[#e8e8e8] bg-white p-7 transition hover:shadow-[0_12px_30px_-14px_rgba(0,0,0,0.15)]"
                >
                  <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#1e88e5]">
                    {item.category}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#222222]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 leading-relaxed text-[#555555]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className={`${sectionPad} scroll-mt-28`}>
          <div className={container}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrow}>How We Work</p>
              <h2 className={heading}>Four clear steps from call to launch.</h2>
            </div>

            <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {processSteps.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-[#e8e8e8] bg-white p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-extrabold text-[#1e88e5]">
                      0{index + 1}
                    </span>
                    <span className="rounded-full bg-[#f0f0f0] px-3 py-1 font-display text-[11px] font-semibold text-[#666666]">
                      {step.timeline}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#222222]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 leading-relaxed text-[#555555]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Plans & Pricing */}
        <section id="pricing" className={`${sectionPad} scroll-mt-28 bg-[#f7f9fc]`}>
          <div className={container}>
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#222222] sm:text-4xl">
                Plans &amp; Pricing
              </h2>
              <p className="mt-5 leading-relaxed text-[#555555]">
                Here at <span className="font-semibold text-[#1e88e5]">{settings.site_name}</span>,
                we believe in fairness in any of our business deals. We have the
                best website design packages in terms of price and final results.
                Below is a summary of our website design packages; please do not
                hesitate to ask for a deal in pricing according to your project
                type.
              </p>
            </div>

            <div className="mt-14 grid items-stretch gap-7 lg:grid-cols-3">
              {pricingPlans.map((plan) => (
                <article
                  key={plan.name}
                  className={`relative flex flex-col overflow-hidden rounded-xl bg-white ${
                    plan.featured
                      ? "border-2 border-[#1e88e5] shadow-[0_24px_50px_-20px_rgba(30,136,229,0.35)]"
                      : "border border-[#e8e8e8] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.12)]"
                  }`}
                >
                  {plan.featured && (
                    <span className="absolute right-4 top-4 rounded-full bg-[#1e88e5] px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                      Most Popular
                    </span>
                  )}
                  <div className="bg-[#f4f4f4] px-7 py-8 text-center">
                    <h3 className="font-display text-2xl font-bold text-[#333333]">
                      {plan.name}
                    </h3>
                    <p className="mt-3 font-display text-[26px] font-extrabold text-[#1e88e5]">
                      From {plan.price}
                    </p>
                    <p className="mt-1 text-sm text-[#777777]">{plan.unit}</p>
                  </div>

                  <ul className="flex-1 space-y-3.5 px-7 py-7 text-[15px] text-[#444444]">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#43a047]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="px-7 pb-7">
                    <a
                      href="#contact"
                      className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e88e5] focus-visible:ring-offset-2 ${
                        plan.featured
                          ? "bg-[#1e88e5] text-white hover:bg-[#1565c0]"
                          : "border border-[#dddddd] bg-white text-[#333333] hover:border-[#1e88e5] hover:text-[#1e88e5]"
                      }`}
                    >
                      Choose {plan.name}
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Payment methods */}
            <div className="mt-10 overflow-hidden rounded-xl border border-[#e8e8e8] bg-white">
              <div className="bg-[#1e88e5] px-7 py-5">
                <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-white/80">
                  Payment Methods
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                  Pay easily with Mobile Money
                </h3>
              </div>
              <div className="px-7 py-6">
                <p className="max-w-2xl text-sm leading-relaxed text-[#555555]">
                  {settings.momo_note}
                </p>
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  {momoMethods.map((method, index) => (
                    <div
                      key={`${method.name}-${method.number}-${index}`}
                      className="flex items-center gap-4 rounded-xl border border-[#e8e8e8] bg-[#f7f9fc] px-5 py-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1e88e5] font-display text-sm font-extrabold text-white">
                        {method.name
                          .split(" ")
                          .map((word) => word[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <div>
                        <dt className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#1e88e5]">
                          {method.name}
                        </dt>
                        <dd className="mt-0.5 font-display text-lg font-extrabold tracking-wide text-[#222222]">
                          {method.number}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Why us + founder */}
        <section className="bg-[#2b2b2b] py-16 text-white sm:py-20">
          <div className={`${container} grid gap-14 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#64b5f6]">
                Why {settings.site_name}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                A studio that treats your website as a revenue asset.
              </h2>
              <p className="mt-5 leading-relaxed text-[#bbbbbb]">
                No bloated page builders, no hidden retainers, and no surprises
                after launch.
              </p>
              <div className="mt-8 flex items-center gap-4 border-t border-[#444444] pt-7">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1e88e5] font-display text-lg font-extrabold text-white">
                  OB
                </span>
                <div>
                  <p className="font-display text-lg font-bold">{founder.name}</p>
                  <p className="text-sm text-[#999999]">{founder.role}</p>
                </div>
              </div>
              <blockquote className="mt-5 leading-relaxed text-[#cccccc]">
                &ldquo;{founder.quote}&rdquo;
              </blockquote>
            </div>

            <dl className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {whyUs.map((item) => (
                <div key={item.title} className="rounded-xl border border-[#444444] bg-[#333333] p-6">
                  <dt className="font-display text-lg font-bold text-white">{item.title}</dt>
                  <dd className="mt-2.5 text-sm leading-relaxed text-[#bbbbbb]">
                    {item.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={`${sectionPad} scroll-mt-28`}>
          <div className={`${container} grid gap-14 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <p className={eyebrow}>Request a Quote</p>
              <h2 className={heading}>Tell us what you are building.</h2>
              <p className="mt-5 text-lg leading-relaxed text-[#555555]">
                Share a brief summary and we will reply within one business day
                with next steps and a time for a discovery call.
              </p>

              <dl className="mt-10 space-y-6 border-t border-[#eeeeee] pt-8">
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#888888]">
                    Direct Email
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${email}`}
                      className="font-display text-lg font-semibold text-[#1e88e5] hover:underline"
                    >
                      {email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#888888]">
                    Phone &amp; WhatsApp
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={phoneHref}
                      className="font-display text-lg font-semibold text-[#1e88e5] hover:underline"
                    >
                      {phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#888888]">
                    Response Time
                  </dt>
                  <dd className="mt-1.5 text-lg font-medium text-[#222222]">
                    Within one business day
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#2b2b2b] text-[#cccccc]">
        <div className={`${container} grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4`}>
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
              About Us
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-[#aaaaaa]">
              {settings.site_name} is a leading website design and development
              company based in Ghana. We take pride in delivering real results to
              our clients — websites that drive targeted traffic, convert
              visitors, and measure return on investment.
            </p>
            <a href="#about" className="mt-3 inline-block text-sm font-medium text-[#1e88e5] hover:underline">
              Read More
            </a>
            <p className="mt-6 text-sm leading-relaxed">
              <span className="font-semibold text-white">Address:</span> {settings.address}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold text-white">Tel:</span>{" "}
              <a href={phoneHref} className="hover:text-white">
                {phoneDisplay}
              </a>
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold text-white">Email:</span>{" "}
              <a href={`mailto:${email}`} className="hover:text-white">
                {email}
              </a>
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
              Company
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { label: "About Us", href: "#about" },
                { label: "Contact Us", href: "#contact" },
                { label: "Our Process", href: "#process" },
                { label: "Plans & Pricing", href: "#pricing" },
                { label: "Client Login", href: "/admin" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="transition hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
              Products &amp; Services
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {services.map((service) => (
                <li key={service.title}>
                  <a href="#services" className="transition hover:text-white">
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
              Information
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { label: "Request a Quote", href: "#contact" },
                { label: "Payment Methods", href: "#pricing" },
                { label: "Who We Serve", href: "#work" },
                { label: "Our Process", href: "#process" },
                { label: "Knowledge Base", href: "#about" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="transition hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#444444]">
          <div className={`${container} flex flex-col gap-2 py-5 text-[13px] text-[#999999] sm:flex-row sm:items-center sm:justify-between`}>
            <p>
              Copyright {year} {settings.site_name} &ndash; All rights reserved.
            </p>
            <p>
              Web design and development studio, Ghana.{" "}
              <a href="/admin" className="text-[#64b5f6] hover:underline">
                Client login
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Amazing Studios on WhatsApp"
        className="fixed right-4 top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-l-full bg-[#25d366] text-white shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition hover:bg-[#1eb856]"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
