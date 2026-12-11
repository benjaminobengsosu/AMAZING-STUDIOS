"use client";

import { useState } from "react";
import { navigation, siteConfig } from "@/lib/site";

function LogoMark() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1e88e5]">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-6 w-6">
        <path
          d="M5 19L12 4.5L19 19"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.2 14.5H15.8"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

type SiteHeaderProps = {
  email?: string;
  phoneDisplay?: string;
  phoneHref?: string;
};

export function SiteHeader({
  email = siteConfig.email,
  phoneDisplay = siteConfig.phoneDisplay,
  phoneHref = siteConfig.phoneHref,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Blue contact bar */}
      <div className="bg-[#1e88e5] text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-2 text-[13px] font-medium">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
            <a
              href={`mailto:${email}`}
              className="uppercase tracking-wide transition hover:text-white/80"
            >
              {email}
            </a>
            <a
              href={phoneHref}
              className="tracking-wide transition hover:text-white/80"
            >
              {phoneDisplay}
            </a>
          </div>
          <a
            href="#contact"
            className="font-semibold uppercase tracking-wider transition hover:text-white/80"
          >
            Let&apos;s Talk
          </a>
        </div>
      </div>

      {/* Main white header */}
      <header className="sticky top-0 z-50 border-b border-[#eeeeee] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
        <nav
          aria-label="Main"
          className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3"
        >
          <a href="#top" className="flex items-center gap-3">
            <LogoMark />
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-bold tracking-tight text-[#1e88e5]">
                AMAZING
              </span>
              <span className="block font-display text-[13px] font-semibold tracking-[0.22em] text-[#333333]">
                STUDIOS
              </span>
            </span>
          </a>

          <ul className="hidden items-center gap-7 lg:flex">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="font-display text-[13px] font-semibold uppercase tracking-wide text-[#333333] transition hover:text-[#1e88e5]"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#contact"
                className="rounded-full bg-[#1e88e5] px-5 py-2.5 font-display text-[13px] font-semibold uppercase tracking-wide text-white transition hover:bg-[#1565c0]"
              >
                Request a Quote
              </a>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#dddddd] text-[#333333] transition hover:bg-[#f5f5f5] lg:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
              {open ? (
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </nav>

        {open && (
          <div id="mobile-nav" className="border-t border-[#eeeeee] bg-white px-5 py-3 lg:hidden">
            <ul className="flex flex-col">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-[#f0f0f0] py-3 font-display text-sm font-semibold uppercase tracking-wide text-[#333333]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#1e88e5] px-5 py-3 font-display text-sm font-semibold uppercase tracking-wide text-white"
            >
              Request a Quote
            </a>
          </div>
        )}
      </header>
    </>
  );
}
