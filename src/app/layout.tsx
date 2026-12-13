import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Open_Sans, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { siteConfig } from "@/lib/site";

// Distinct variable names avoid a self-referential custom property cycle.
const displayFont = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const sansFont = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-opensans",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://amazingstudios.dev"
).replace(/\/+$/, "");

const ogImage = {
  url: "/images/code.jpg",
  width: 1200,
  height: 800,
  alt: "Amazing Studios build environment showing custom website source code",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg" }],
  },
  title: {
    default: `${siteConfig.name} | Web Design and Development Studio`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Web Design and Development Studio`,
    description: siteConfig.description,
    url: "/",
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Web Design and Development Studio`,
    description: siteConfig.description,
    images: [ogImage.url],
  },
};

// Structured data so search engines and Google's business results can read
// the studio's contact details directly from the page.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteUrl,
  email: siteConfig.email,
  telephone: siteConfig.phoneHref,
  image: `${siteUrl}/images/code.jpg`,
  priceRange: "GH₵800 - GH₵5,000+",
  areaServed: { "@type": "Country", name: "Ghana" },
  address: { "@type": "PostalAddress", addressCountry: "GH" },
  openingHours: "Mo-Fr 09:00-18:00",
};


/**
 * JSON.stringify does not escape `<`, `>` or `&`, so a value containing
 * `</script>` would terminate the tag and allow markup injection. Escaping
 * them as unicode sequences keeps the output valid JSON while making the
 * payload inert inside a script element.
 */
function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export const viewport: Viewport = {
  themeColor: "#f7f9fc",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="bg-[#f7f9fc] font-sans text-[#222222] antialiased selection:bg-[#1e88e5]/15 selection:text-[#222222]">
        <a
          href="#top"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#222222] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
