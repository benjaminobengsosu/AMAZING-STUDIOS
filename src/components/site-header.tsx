"use client";

import { useState } from "react";
import { navigation, siteConfig } from "@/lib/site";
import { StudioMark } from "@/components/studio-mark";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6DDD0] bg-[#FAF7F2]/92 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3.5 lg:px-8"
      >
        <a href="#top" className="flex items-center gap-2.5">
          <StudioMark className="h-8 w-8" />
          <span className="font-display text-lg font-bold tracking-tight text-[#231C18]">
            {siteConfig.name}
          </span>
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-sm font-medium text-[#5E544C] transition hover:text-[#231C18]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="#contact"
            className="hidden rounded-full bg-[#C84B24] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#AA3D1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B24] focus-visible:ring-offset-2 sm:inline-flex"
          >
            Start a project
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFD6C9] bg-white text-[#231C18] transition hover:bg-[#F5EFE6] md:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
              {open ? (
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-nav" className="border-t border-[#E6DDD0] bg-[#FAF7F2] px-6 py-4 md:hidden">
          <ul className="flex flex-col">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-[#EFE8DC] py-3 text-[15px] font-medium text-[#231C18]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#C84B24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AA3D1B]"
          >
            Start a project
          </a>
        </div>
      )}
    </header>
  );
}
