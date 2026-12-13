import {
  BrowserFrame,
  MiniSite,
  ResponsiveShowcase,
} from "@/components/device-mockup";
import { RichText } from "@/components/rich-text";
import { ContactForm } from "@/components/contact-form";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { StudioMark } from "@/components/studio-mark";
import {
  extraServices,
  footerColumns,
  heroHighlights,
  industries,
  pricingPlans,
  processSteps,
  services,
  siteConfig,
  solutions,
  stats,
  whyUs,
} from "@/lib/site";
import { getPortfolio, getSiteContent, safeVariant } from "@/lib/settings";

export const dynamic = "force-dynamic";

const container = "mx-auto w-full max-w-6xl px-6 lg:px-8";
const sectionClass = "border-t border-[var(--border)] py-16 sm:py-24 lg:py-28";
const eyebrow =
  "font-mono text-xs font-medium uppercase tracking-[0.18em] text-[var(--brand)]";
const heading =
  "mt-4 font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-[var(--text)] sm:text-4xl lg:text-[2.75rem]";
const headingLight = "font-normal text-[var(--muted)]";
const primaryButton =
  "inline-flex items-center justify-center rounded-full bg-[var(--brand)] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--brand-dark)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]";
const secondaryButton =
  "inline-flex items-center justify-center rounded-full border border-[#cbd5e1] bg-white px-7 py-3.5 text-sm font-semibold text-[var(--text)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]";
const inlineLink =
  "font-medium text-[var(--brand)] underline decoration-[#bfdbfe] underline-offset-4 transition hover:text-[var(--brand-dark)] hover:decoration-[var(--brand)]";

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 8H13M13 8L9 4M13 8L9 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function HomePage() {
  const year = new Date().getFullYear();
  const content = await getSiteContent();
  const portfolio = await getPortfolio();

  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
      style={
        {
          "--brand": content.themeAccent,
          "--brand-dark": content.themeAccentDark,
          "--bg": content.themeBackground,
          "--surface": content.themeSurface,
          "--text": content.themeText,
          "--muted": content.themeMuted,
          "--border": content.themeBorder,
          "--dark": content.themeDark,
        } as React.CSSProperties
      }
    >
      {/* Studio contact bar */}
      <div className="bg-[var(--brand)] text-white">
        <div
          className={`${container} flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 py-2.5 text-xs font-medium`}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="text-white/95">{content.availability}</span>
          </div>
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide underline decoration-white/50 underline-offset-4 transition hover:decoration-white"
          >
            <span>Let&apos;s talk</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <SiteHeader />

      <main id="top" tabIndex={-1} className="outline-none">
        {/* Hero */}
        <section
          className={`${container} grid items-center gap-12 pb-20 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-12 lg:gap-12`}
        >
          <div className="lg:col-span-6">
            <p className={eyebrow}>
              Web design studio in Ghana &middot; Custom builds &middot; No templates
            </p>
            <h1 className="mt-5 font-display text-[2.15rem] font-extrabold uppercase leading-[1.05] tracking-[-0.02em] text-[var(--text)] sm:text-5xl lg:text-[3.5rem]">
              {content.heroLine1}
              <span className="block text-[var(--brand)]">{content.heroLine2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">
              <RichText text={content.heroBody} />
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a href="#contact" className={primaryButton}>
                Start your project
              </a>
              <a href="#pricing" className={secondaryButton}>
                View plans &amp; pricing
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#6b7280]">
              {heroHighlights.map((item, idx) => (
                <li key={item} className="flex items-center gap-2">
                  {idx === 0 ? (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#2F855A]"
                    />
                  ) : (
                    <span aria-hidden="true" className="text-[#cbd5e1]">
                      &middot;
                    </span>
                  )}
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[var(--border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.imageHero ? "/api/image/imageHero" : "/images/hero-team.jpg"}
                  alt="Amazing Studios team reviewing a client website together"
                  loading="eager"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div className="relative -mt-10 mx-2 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-[0_24px_60px_-24px_rgba(34,34,34,0.18)] sm:-mt-16 sm:mx-3 sm:p-7">
                <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-4">
                  <div className="flex items-center gap-3">
                    <StudioMark className="h-9 w-9" />
                    <div>
                      <p className="font-display text-sm font-bold text-[var(--text)]">
                        {siteConfig.name}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-[#2F855A]">
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 rounded-full bg-[#2F855A]"
                        />
                        <span>Replying to enquiries within 1 day</span>
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--bg)] px-3 py-1 font-mono text-[11px] font-medium text-[#6b7280]">
                    STUDIO DESK
                  </span>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--brand)] px-4 py-3.5 text-sm leading-relaxed text-white">
                    Our old website looks dated and barely brings in leads. Can
                    you redesign and build something credible?
                  </div>
                  <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3.5 text-sm leading-relaxed text-[var(--text)]">
                    <p>Yes. Here is how we ship a complete rebuild in four weeks:</p>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--muted)]">
                      <li className="flex items-center gap-2">
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />
                        <span>Week 1: Clear structure and a fixed written quote</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />
                        <span>Week 2: Custom layout, typography and real copy</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />
                        <span>Weeks 3-4: Fast code, hardened database and launch</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Market stats */}
        <section
          aria-label="Why an Amazing Studios website"
          className="border-y border-[var(--border)] bg-[#eef3fa]/65"
        >
          <div
            className={`${container} grid gap-10 py-12 sm:grid-cols-3 sm:gap-8`}
          >
            {stats.map((stat) => (
              <div
                key={stat.value}
                className="sm:border-l sm:border-[#cbd5e1] sm:pl-6 sm:first:border-l-0 sm:first:pl-0"
              >
                <p className="font-display text-4xl font-extrabold tracking-tight text-[var(--brand)]">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-[#374151]">
                  {stat.label}
                </p>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6b7280]">
                  {stat.source}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Two-column solutions */}
        <section id="solutions" className={sectionClass}>
          <div className={container}>
            <div className="max-w-3xl">
              <p className={eyebrow}>Web solutions</p>
              <h2 className={heading}>
                Web design <span className={headingLight}>&amp; development</span>
              </h2>
            </div>

            <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-12">
              {solutions.map((solution) => (
                <article key={solution.title}>
                  <BrowserFrame url={solution.url} className="mb-7">
                    <MiniSite variant={solution.variant} />
                  </BrowserFrame>

                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
                    {solution.kicker}
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text)]">
                    {solution.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-[var(--muted)]">
                    <RichText text={solution.body} />
                  </p>
                  <a
                    href={solution.href}
                    className={`mt-5 inline-flex items-center gap-2 ${inlineLink}`}
                  >
                    <span>{solution.cta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className={sectionClass}>
          <div className={container}>
            <div className="max-w-3xl">
              <p className={eyebrow}>What we offer</p>
              <h2 className={heading}>
                Everything <span className={headingLight}>you need online</span>
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
                <RichText text="From a sharp company website to a custom web application, we choose the architecture that solves your business problem." />
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <article
                  key={service.title}
                  className="rounded-2xl border border-[var(--border)] bg-white p-7 transition hover:border-[#94a3b8] hover:shadow-[0_12px_30px_-16px_rgba(34,34,34,0.12)]"
                >
                  <span className="inline-flex rounded-full bg-[#e8f1fd] px-3 py-1 font-mono text-xs font-semibold text-[var(--brand)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[var(--text)]">
                    {service.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-[var(--muted)]">
                    {service.description}
                  </p>
                  {service.href && (
                    <a
                      href={service.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] underline decoration-[#bfdbfe] underline-offset-4 transition hover:text-[var(--brand-dark)] hover:decoration-[var(--brand-dark)]"
                    >
                      <span>Open subscriptions</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Recent builds */}
        <section
          id="builds"
          className="border-t border-[var(--border)] bg-[#eef3fa]/65 py-20 sm:py-28"
        >
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className={eyebrow}>Recent builds</p>
                <h2 className={heading}>
                  Work <span className={headingLight}>you can see</span>
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
                  <RichText text="Real layouts built for Ghanaian businesses — each one designed around how that industry actually wins customers." />
                </p>
              </div>
              <a href="#contact" className={secondaryButton}>
                Start yours
              </a>
            </div>

            <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((build) => (
                <article key={build.name}>
                  <BrowserFrame url={build.url}>
                    <MiniSite variant={safeVariant(build.variant)} />
                  </BrowserFrame>
                  <div className="mt-5 border-t border-[#cbd5e1] pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--brand)]">
                      {build.sector}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-bold text-[var(--text)]">
                      {build.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      {build.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Industries */}
        <section id="work" className={sectionClass}>
          <div className={container}>
            <div className="max-w-3xl">
              <p className={eyebrow}>Who we build for</p>
              <h2 className={heading}>
                Built for <span className={headingLight}>your industry</span>
              </h2>
            </div>

            <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {industries.map((item) => (
                <article key={item.title} className="border-t border-[#cbd5e1] pt-6">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand)]">
                    {item.category}
                  </p>
                  <h3 className="mt-3 text-lg font-semibold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-16 grid items-center gap-14 lg:grid-cols-2 lg:gap-12">
              <div className="pr-4 sm:pr-8">
                <ResponsiveShowcase url="amafashion.com.gh" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text)]">
                  Responsive on every device
                </h3>
                <p className="mt-4 leading-relaxed text-[var(--muted)]">
                  <RichText text="Most of your customers are on a phone. Every site we ship is tested on real mobile devices, tablets and desktops so nothing breaks, nothing overlaps and nothing loads slowly." />
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    "Mobile-first layouts tested on real devices",
                    "Fast loading on Ghanaian mobile networks",
                    "Search-ready structure from day one",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-[#2F855A]" />
                      <span className="text-[#374151]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className={sectionClass}>
          <div className={container}>
            <div className="max-w-3xl">
              <p className={eyebrow}>How we work</p>
              <h2 className={heading}>
                Four steps <span className={headingLight}>to launch</span>
              </h2>
            </div>

            <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {processSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-[var(--border)] bg-white p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[var(--brand)]">
                      0{index + 1}
                    </span>
                    <span className="rounded-full bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[11px] text-[#6b7280]">
                      {step.timeline}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[var(--text)]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 leading-relaxed text-[var(--muted)]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Plans and pricing */}
        <section
          id="pricing"
          className="border-t border-[var(--border)] bg-[#eef3fa]/65 py-20 sm:py-28"
        >
          <div className={container}>
            <div className="mx-auto max-w-3xl text-center">
              <p className={eyebrow}>Fair, published prices</p>
              <h2 className={heading}>
                Plans <span className={headingLight}>&amp; pricing</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
                <RichText text="Here at Amazing Studios we price our work plainly. Below is a summary of our website packages; ask us about a deal for your project type." />
              </p>
            </div>

            <div className="mt-16 grid items-stretch gap-7 lg:grid-cols-3">
              {pricingPlans.map((plan) => (
                <article
                  key={plan.name}
                  className={`flex flex-col rounded-3xl p-8 text-center ${
                    plan.featured
                      ? "border-2 border-[var(--brand)] bg-white shadow-[0_24px_60px_-24px_rgba(30,136,229,0.22)]"
                      : "border border-[var(--border)] bg-[#f8fafc]"
                  }`}
                >
                  {plan.badge && (
                    <span className="mx-auto -mt-11 mb-4 w-fit rounded-full bg-[var(--brand)] px-4 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] text-white">
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="font-display text-xl font-bold text-[var(--text)]">
                    {plan.name}
                  </h3>
                  <p className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance break-words text-[var(--brand)] sm:text-[1.75rem]">
                    {plan.price}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#6b7280]">
                    {plan.unit}
                  </p>
                  <p className="mx-auto mt-4 max-w-[26ch] text-sm leading-relaxed text-[var(--muted)]">
                    {plan.subtitle}
                  </p>

                  <ul className="mt-7 flex-1 space-y-3.5 border-t border-[#E1D8CB] pt-7 text-sm text-[#374151]">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start justify-center gap-2.5">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#2F855A]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href="#contact"
                    className={`mt-8 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 ${
                      plan.featured
                        ? "bg-[var(--brand)] text-white hover:bg-[var(--brand-dark)]"
                        : "border border-[#cbd5e1] bg-white text-[var(--text)] hover:border-[#94a3b8]"
                    }`}
                  >
                    {plan.ctaLabel}
                  </a>
                </article>
              ))}
            </div>

            <div className="mt-12 rounded-2xl border border-[var(--border)] bg-white p-6 text-center sm:p-8">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand)]">
                Also available
              </p>
              <ul className="mx-auto mt-5 grid max-w-4xl gap-x-10 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {extraServices.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-4 border-b border-[#f1f5f9] pb-2.5 text-sm"
                  >
                    <span className="font-medium text-[#374151]">{item.name}</span>
                    <span className="whitespace-nowrap font-mono text-xs font-semibold text-[var(--brand)]">
                      {item.price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Inside the studio */}
        <section className={sectionClass}>
          <div className={container}>
            <div className="max-w-2xl">
              <p className={eyebrow}>Inside the studio</p>
              <h2 className={heading}>
                How the work <span className={headingLight}>actually happens.</span>
              </h2>
              <p className="mt-5 leading-relaxed text-[var(--muted)]">
                <RichText text="Every project is designed, coded and tested by hand before it reaches your customers." />
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              <figure>
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-[var(--border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.imageStudio1 ? "/api/image/imageStudio1" : "/images/workspace.jpg"}
                    alt="Design and development workstation with two monitors"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-[var(--muted)]">
                  Design and build happen side by side, so nothing is lost in a handover.
                </figcaption>
              </figure>

              <figure>
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-[var(--border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.imageStudio2 ? "/api/image/imageStudio2" : "/images/code.jpg"}
                    alt="Clean application source code on screen"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-[var(--muted)]">
                  Hand-written code, reviewed and tested before every launch.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Why us */}
        <section className="bg-[var(--dark)] py-20 text-[var(--bg)] sm:py-28">
          <div className={`${container} grid gap-14 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#64b5f6]">
                Why {siteConfig.name}
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.01em] sm:text-4xl lg:text-[2.75rem]">
                A studio that builds for{" "}
                <span className="font-normal text-[#94a3b8]">how your business works.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#94a3b8]">
                You get the source code, the accounts and a price agreed
                before any work starts.
              </p>
              <a
                href="#contact"
                className="mt-8 inline-flex items-center justify-center rounded-full bg-[var(--brand)] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-dark)]"
              >
                Book a discovery call
              </a>
            </div>

            <dl className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {whyUs.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#1e293b] bg-[#1e293b] p-6"
                >
                  <dt className="font-display text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </dt>
                  <dd className="mt-2.5 text-sm leading-relaxed text-[#94a3b8]">
                    {item.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Payment methods */}
        <section
          id="payments"
          aria-label={content.paymentHeading}
          className="border-t border-[var(--border)] bg-[#eef3fa]/65"
        >
          <div className={`${container} py-20`}>
            <div className="max-w-3xl">
              <p className={eyebrow}>{content.paymentHeading}</p>
              <h2 className={heading}>{content.paymentTitle}</h2>
              <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
                <RichText text={content.paymentIntro} />
              </p>
            </div>

            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
              {[
                {
                  provider: content.paymentProvider1,
                  number: content.paymentNumber1,
                },
                {
                  provider: content.paymentProvider2,
                  number: content.paymentNumber2,
                },
              ]
                .filter(
                  (method) =>
                    method.provider.trim() !== "" && method.number.trim() !== "",
                )
                .map((method) => (
                  <li
                    key={method.number}
                    className="rounded-2xl border border-[var(--border)] bg-white p-6"
                  >
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brand)]">
                      {method.provider}
                    </p>
                    <p className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[var(--text)]">
                      {method.number}
                    </p>
                    <a
                      href={`https://wa.me/${content.whatsappNumber.replace(
                        /[^0-9]/g,
                        "",
                      )}?text=${encodeURIComponent(
                        `Payment receipt for ${method.provider} - ${method.number}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)] underline decoration-[#bfdbfe] underline-offset-4 transition hover:text-[var(--brand-dark)]"
                    >
                      <span>Share your receipt on WhatsApp</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
            </ul>

            {content.paymentNote.trim() !== "" && (
              <p className="mt-8 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                <RichText text={content.paymentNote} />
              </p>
            )}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className={sectionClass}>
          <div className={`${container} grid gap-14 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <p className={eyebrow}>Start a conversation</p>
              <h2 className={heading}>
                Tell us <span className={headingLight}>what you are building</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">
                <RichText text="Share a brief summary and we will reply within one business day with next steps and a time for a free discovery call." />
              </p>

              <dl className="mt-10 space-y-6 border-t border-[var(--border)] pt-8">
                <div>
                  <dt className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#6b7280]">
                    Direct email
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${content.email}`}
                      className="font-display text-lg font-semibold text-[var(--text)] underline decoration-[#94a3b8] underline-offset-4 transition hover:text-[var(--brand)] hover:decoration-[var(--brand)]"
                    >
                      {content.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#6b7280]">
                    Phone and WhatsApp
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`tel:${content.phoneHref}`}
                      className="font-display text-lg font-semibold text-[var(--text)] underline decoration-[#94a3b8] underline-offset-4 transition hover:text-[var(--brand)] hover:decoration-[var(--brand)]"
                    >
                      {content.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#6b7280]">
                    Response time
                  </dt>
                  <dd className="mt-1.5 text-lg font-medium text-[var(--text)]">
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

      <WhatsAppButton number={content.whatsappNumber} />

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--dark)] text-[#94a3b8]">
        <div className={`${container} py-16`}>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <StudioMark className="h-8 w-8" />
                <span className="font-display text-base font-bold text-white">
                  {siteConfig.name}
                </span>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-relaxed">
                <RichText text={content.footerAbout} />
              </p>
              <address className="mt-6 space-y-2 text-sm not-italic">
                <p className="font-semibold text-white">Address: {content.address}</p>
                <p>
                  <a
                    href={`tel:${content.phoneHref}`}
                    className="font-semibold text-white underline decoration-[#334155] underline-offset-4 transition hover:text-[#64b5f6] hover:decoration-[#64b5f6]"
                  >
                    Tel: {content.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${content.email}`}
                    className="underline decoration-[#334155] underline-offset-4 transition hover:text-[#64b5f6] hover:decoration-[#64b5f6]"
                  >
                    {content.email}
                  </a>
                </p>
                <p className="text-[#64748b]">{content.responseTime}</p>
              </address>
            </div>

            {footerColumns.map((column) => (
              <div key={column.heading} className="lg:col-span-2">
                <h2 className="border-b border-[#1e293b] pb-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                  {column.heading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.heading}-${link.label}`}>
                      <a
                        href={link.href}
                        className="text-sm transition hover:text-[#64b5f6]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#1e293b]">
          <div
            className={`${container} flex flex-col gap-3 pb-20 pt-5 text-xs sm:flex-row sm:items-center sm:justify-between`}
          >
            <p>
              Copyright {year} {siteConfig.name} &mdash; All rights reserved.
            </p>
            <p className="text-[#64748b]">
              Web design and software studio &middot; {siteConfig.location}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
